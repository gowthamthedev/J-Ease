"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { REVIEW_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { loadRequestSnapshot } from "@/lib/requests";
import { canPerform } from "@/lib/requestMachine";
import { requireActionUser } from "@/lib/session";
import { recomputeUserStats } from "@/lib/stats";
import { reviewSchema, firstIssue } from "@/lib/validators";

export type ReviewState = { error?: string; ok?: boolean; trustBefore?: number; trustAfter?: number; name?: string } | undefined;

export async function submitReview(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await requireActionUser();
  const parsed = reviewSchema.safeParse({
    requestId: formData.get("requestId"),
    rating: formData.get("rating"),
    comment: formData.get("comment") ?? "",
    tags: formData.getAll("tags").filter((t): t is string => typeof t === "string"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const { requestId, rating, comment, tags } = parsed.data;

  const loaded = await loadRequestSnapshot(requestId);
  if (!loaded) return { error: "That request no longer exists." };
  const { request, snapshot } = loaded;
  const verdict = canPerform(snapshot, user.id, "REVIEW");
  if (!verdict.ok) return { error: verdict.error };

  const revieweeId = user.id === request.seekerId ? request.providerId! : request.seekerId;
  const reviewee = await db.user.findUniqueOrThrow({ where: { id: revieweeId }, select: { name: true, trustScore: true } });

  await db.review.create({
    data: {
      requestId,
      reviewerId: user.id,
      revieweeId,
      rating,
      comment,
      tags: tags.filter((t) => (REVIEW_TAGS as readonly string[]).includes(t)).join(","),
    },
  });
  const trust = await recomputeUserStats(db, revieweeId);
  await notify(revieweeId, `${user.name.split(" ")[0]} gave you ${rating}★ for “${request.title}”`, `/requests/${requestId}`);

  revalidatePath(`/requests/${requestId}`);
  revalidatePath(`/providers/${revieweeId}`);
  return { ok: true, name: reviewee.name, trustBefore: reviewee.trustScore, trustAfter: trust.score };
}

export async function endorseSkill(formData: FormData) {
  const user = await requireActionUser();
  const requestId = String(formData.get("requestId") ?? "");
  const page = `/requests/${requestId}`;
  const loaded = await loadRequestSnapshot(requestId);
  if (!loaded) redirect("/dashboard");
  const { request, snapshot } = loaded;

  const verdict = canPerform(snapshot, user.id, "ENDORSE");
  if (!verdict.ok) redirect(`${page}?error=${encodeURIComponent(verdict.error)}`);

  const userSkill = await db.userSkill.findUnique({
    where: { userId_skillId: { userId: request.providerId!, skillId: request.skillId } },
  });
  if (!userSkill) redirect(`${page}?error=${encodeURIComponent("They no longer list this skill.")}`);

  const existing = await db.endorsement.findUnique({
    where: { userSkillId_endorserId: { userSkillId: userSkill.id, endorserId: user.id } },
  });
  if (!existing) {
    await db.$transaction([
      db.endorsement.create({ data: { userSkillId: userSkill.id, endorserId: user.id, requestId } }),
      db.userSkill.update({ where: { id: userSkill.id }, data: { endorsementCount: { increment: 1 } } }),
    ]);
    await recomputeUserStats(db, request.providerId!);
    await notify(request.providerId!, `${user.name.split(" ")[0]} endorsed your ${request.skill.name} skill`, `/providers/${request.providerId}`);
  }

  revalidatePath(page);
  redirect(`${page}?done=endorsed`);
}
