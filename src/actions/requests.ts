"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MAX_INVITES } from "@/lib/constants";
import { db } from "@/lib/db";
import { findLocality } from "@/lib/geo";
import { notify } from "@/lib/notify";
import { breakdownJson, matchesForRequest, parseLocalDate } from "@/lib/requests";
import { requireActionUser } from "@/lib/session";
import { firstIssue, requestSchema, type FormState } from "@/lib/validators";
import { parseTime } from "@/lib/availability";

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
  return null;
}

export async function inviteProvider(formData: FormData) {
  const user = await requireActionUser();
  const requestId = String(formData.get("requestId") ?? "");
  const providerId = String(formData.get("providerId") ?? "");
  const error = await sendInvite(requestId, providerId, user.id, user.name);
  revalidatePath(`/requests/${requestId}`);
  if (error) redirect(`/requests/${requestId}?error=${encodeURIComponent(error)}`);
}
