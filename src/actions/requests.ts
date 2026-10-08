"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MAX_INVITES } from "@/lib/constants";
import { db } from "@/lib/db";
import { findLocality } from "@/lib/geo";
import { notify } from "@/lib/notify";
import { breakdownJson, loadRequestSnapshot, matchesForRequest, parseLocalDate } from "@/lib/requests";
import { ACTIONS, canPerform, nextStatus, type RequestAction } from "@/lib/requestMachine";
import { requireActionUser } from "@/lib/session";
import * as showcase from "@/lib/showcase";
import { recomputeUserStats } from "@/lib/stats";
import { firstIssue, requestSchema, type FormState } from "@/lib/validators";
import { parseTime } from "@/lib/availability";

const FLASH: Partial<Record<RequestAction, string>> = {
  ACCEPT_INVITE: "accepted",
  DECLINE_INVITE: "declined",
  ACCEPT_OFFER: "accepted",
  DECLINE_OFFER: "offer-declined",
  MARK_DONE: "marked-done",
  CONFIRM: "completed",
  CANCEL: "cancelled",
};

/** Applies one lifecycle transition after the state machine approves it. */
export async function act(formData: FormData) {
  const user = await requireActionUser();
  const requestId = String(formData.get("requestId") ?? "");
  const action = String(formData.get("action") ?? "") as RequestAction;
  const target = String(formData.get("providerId") ?? "") || undefined;
  if (!ACTIONS.includes(action) || action === "REVIEW" || action === "ENDORSE") throw new Error("Unknown action.");

  const loaded = await loadRequestSnapshot(requestId);
  if (!loaded) redirect("/dashboard");
  const { request, snapshot } = loaded;
  const page = `/requests/${requestId}`;
  const verdict = canPerform(snapshot, user.id, action, target);
  if (!verdict.ok) redirect(`${page}?error=${encodeURIComponent(verdict.error)}`);

  const status = nextStatus(snapshot.status, action);
  const firstName = user.name.split(" ")[0];
  const now = new Date();

  switch (action) {
    case "ACCEPT_INVITE":
    case "ACCEPT_OFFER": {
      const providerId = action === "ACCEPT_INVITE" ? user.id : target!;
      await db.$transaction([
        db.match.updateMany({ where: { requestId, providerId }, data: { status: "ACCEPTED" } }),
        db.match.updateMany({
          where: { requestId, providerId: { not: providerId }, status: { in: ["INVITED", "OFFERED"] } },
          data: { status: "CLOSED" },
        }),
        db.serviceRequest.update({ where: { id: requestId }, data: { status, providerId, acceptedAt: now } }),
      ]);
      await recomputeUserStats(db, providerId);
      if (action === "ACCEPT_INVITE") {
        await notify(request.seekerId, `${firstName} accepted your request “${request.title}”`, page);
      } else {
        await notify(providerId, `${firstName} accepted your offer for “${request.title}”`, page);
      }
      const others = snapshot.matches.filter(
        (m) => m.providerId !== providerId && (m.status === "INVITED" || m.status === "OFFERED"),
      );
      for (const m of others) await notify(m.providerId, `“${request.title}” was filled by someone else`, page);
      break;
    }
    case "DECLINE_INVITE":
      await db.match.updateMany({ where: { requestId, providerId: user.id }, data: { status: "DECLINED" } });
      await notify(request.seekerId, `${firstName} can't take “${request.title}”. Try your next match.`, page);
      break;
    case "DECLINE_OFFER":
      await db.match.updateMany({ where: { requestId, providerId: target! }, data: { status: "DECLINED" } });
      await notify(target!, `Your offer for “${request.title}” wasn't taken this time`, page);
      break;
    case "MARK_DONE":
      await db.serviceRequest.update({ where: { id: requestId }, data: { status } });
      await notify(request.seekerId, `${firstName} marked “${request.title}” as done. Please confirm.`, page);
      await showcase.afterMarkDone(requestId);
      break;
    case "CONFIRM":
      await db.serviceRequest.update({ where: { id: requestId }, data: { status, completedAt: now } });
      await recomputeUserStats(db, request.providerId!);
      await notify(request.providerId!, `${firstName} confirmed “${request.title}” is complete. Leave a review!`, page);
      break;
    case "CANCEL": {
      // A seeker cancelling shouldn't count against the provider's completion rate.
      await db.$transaction([
        db.match.updateMany({ where: { requestId, status: { in: ["INVITED", "OFFERED", "ACCEPTED"] } }, data: { status: "CLOSED" } }),
        db.serviceRequest.update({ where: { id: requestId }, data: { status, acceptedAt: null } }),
      ]);
      if (request.providerId) await recomputeUserStats(db, request.providerId);
      const affected = snapshot.matches.filter((m) => ["INVITED", "OFFERED", "ACCEPTED"].includes(m.status));
      for (const m of affected) await notify(m.providerId, `${firstName} cancelled “${request.title}”`, page);
      break;
    }
  }

  revalidatePath(page);
  revalidatePath("/dashboard");
  redirect(`${page}?done=${FLASH[action]}`);
}

export async function createRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActionUser();
  const parsed = requestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data;

  const area = findLocality(d.locality);
  if (!area) return { error: "Pick an area from the list." };
  if (!(await db.skill.findUnique({ where: { id: d.skillId }, select: { id: true } }))) {
    return { error: "That skill no longer exists. Pick another." };
  }

  const preferredDate = parseLocalDate(d.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (preferredDate && preferredDate < today) return { error: "Pick today or a future date." };

  // Use the exact profile location when the request is in the user's own area.
  const point = area.name === user.locality ? { lat: user.lat, lng: user.lng } : { lat: area.lat, lng: area.lng };

  const request = await db.serviceRequest.create({
    data: {
      seekerId: user.id,
      skillId: d.skillId,
      title: d.title,
      description: d.description,
      locality: area.name,
      ...point,
      mode: d.mode,
      preferredDate,
      startMin: preferredDate ? parseTime(d.start) : null,
      durationMin: d.durationMin,
      budget: d.budget === "" ? null : d.budget,
      urgency: d.urgency,
    },
  });

  if (!d.providerId) redirect(`/requests/${request.id}`);
  const inviteError = await sendInvite(request.id, d.providerId, user.id, user.name);
  redirect(`/requests/${request.id}?${inviteError ? `error=${encodeURIComponent(inviteError)}` : "invited=1"}`);
}

async function sendInvite(requestId: string, providerId: string, seekerId: string, seekerName: string) {
  const request = await db.serviceRequest.findUnique({ where: { id: requestId }, include: { matches: true } });
  if (!request || request.seekerId !== seekerId) return "You can only send invites for your own requests.";
  if (request.status !== "OPEN") return "This request is no longer open.";
  if (request.matches.some((m) => m.providerId === providerId)) return "You've already contacted this person.";
  if (request.matches.filter((m) => m.status === "INVITED").length >= MAX_INVITES) {
    return `You can have up to ${MAX_INVITES} invites waiting at once.`;
  }

  const match = (await matchesForRequest(request)).find((m) => m.candidate.userId === providerId);
  if (!match) return "This person can't take this request (too far, wrong session type, or no matching skill).";

  await db.match.create({
    data: {
      requestId,
      providerId,
      score: match.score,
      breakdown: breakdownJson(match),
      initiatedBy: "SEEKER",
      status: "INVITED",
    },
  });
  await notify(providerId, `${seekerName} invited you to help with “${request.title}”`, `/requests/${requestId}`);
  await showcase.afterInvite(requestId, providerId);
  return null;
}

/** A provider volunteers for an open request; the seeker can then accept the offer. */
export async function offerHelp(formData: FormData) {
  const user = await requireActionUser();
  const requestId = String(formData.get("requestId") ?? "");
  const page = `/requests/${requestId}`;
  const request = await db.serviceRequest.findUnique({ where: { id: requestId }, include: { matches: true } });
  if (!request) redirect("/dashboard");

  const fail = (msg: string) => redirect(`${page}?error=${encodeURIComponent(msg)}`);
  if (request.seekerId === user.id) fail("You can't offer to help with your own request.");
  if (request.status !== "OPEN") fail("This request is no longer open.");
  if (request.matches.some((m) => m.providerId === user.id)) fail("You're already part of this request.");

  const match = (await matchesForRequest(request)).find((m) => m.candidate.userId === user.id && m.exactSkill);
  if (!match) fail("You can only offer help for skills on your profile, within your travel distance.");

  await db.match.create({
    data: { requestId, providerId: user.id, score: match!.score, breakdown: breakdownJson(match!), initiatedBy: "PROVIDER", status: "OFFERED" },
  });
  await notify(request.seekerId, `${user.name.split(" ")[0]} offered to help with “${request.title}”`, page);
  await showcase.afterOffer(requestId, user.id);
  revalidatePath(page);
  revalidatePath("/dashboard");
  redirect(`${page}?done=offered`);
}

export async function inviteProvider(formData: FormData) {
  const user = await requireActionUser();
  const requestId = String(formData.get("requestId") ?? "");
  const providerId = String(formData.get("providerId") ?? "");
  const error = await sendInvite(requestId, providerId, user.id, user.name);
  revalidatePath(`/requests/${requestId}`);
  if (error) redirect(`/requests/${requestId}?error=${encodeURIComponent(error)}`);
}
