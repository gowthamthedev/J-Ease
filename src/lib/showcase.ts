import "server-only";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { recomputeUserStats } from "@/lib/stats";

/**
 * Showcase (sample) profiles answer automatically so every flow can be demoed on
 * the live site without a second person. Each auto-reply says it's a showcase profile.
 */

const first = (name: string) => name.split(" ")[0];

async function accept(requestId: string, providerId: string) {
  const now = new Date();
  await db.$transaction([
    db.match.updateMany({ where: { requestId, providerId }, data: { status: "ACCEPTED" } }),
    db.match.updateMany({
      where: { requestId, providerId: { not: providerId }, status: { in: ["INVITED", "OFFERED"] } },
      data: { status: "CLOSED" },
    }),
    db.serviceRequest.update({ where: { id: requestId }, data: { status: "ACCEPTED", providerId, acceptedAt: now } }),
  ]);
}

/** A seeker invited a showcase helper: accept, say hello, and mark the job done so the seeker can confirm and rate. */
export async function afterInvite(requestId: string, providerId: string) {
  const [request, provider] = await Promise.all([
    db.serviceRequest.findUnique({ where: { id: requestId }, include: { seeker: { select: { name: true } } } }),
    db.user.findUnique({ where: { id: providerId }, select: { name: true, isSample: true } }),
  ]);
  if (!request || !provider?.isSample || request.status !== "OPEN") return;

  await accept(requestId, providerId);
  await db.message.create({
    data: {
      requestId,
      senderId: providerId,
      body: `Hi ${first(request.seeker.name)}! Happy to help with “${request.title}”. I'm a showcase profile on J-Ease, so I've marked this as done for the demo. Go ahead and confirm and rate it.`,
    },
  });
  await db.serviceRequest.update({ where: { id: requestId }, data: { status: "AWAITING_CONFIRMATION" } });
  await recomputeUserStats(db, providerId);
  await notify(
    request.seekerId,
    `${first(provider.name)} (showcase profile) accepted “${request.title}” and marked it done. Confirm and rate.`,
    `/requests/${requestId}`,
  );
}

/** A helper offered to help a showcase seeker: the seeker accepts the offer. */
export async function afterOffer(requestId: string, providerId: string) {
  const request = await db.serviceRequest.findUnique({ where: { id: requestId }, include: { seeker: { select: { name: true, isSample: true } } } });
  if (!request?.seeker.isSample || request.status !== "OPEN") return;

  await accept(requestId, providerId);
  await recomputeUserStats(db, providerId);
  await db.message.create({
    data: {
      requestId,
      senderId: request.seekerId,
      body: `Thanks for offering! I'm a showcase profile on J-Ease. Mark the job done when you're ready and I'll confirm it.`,
    },
  });
  await notify(providerId, `${first(request.seeker.name)} (showcase profile) accepted your offer for “${request.title}”`, `/requests/${requestId}`);
}

/** A helper marked a showcase seeker's job done: confirm it and leave a review. */
export async function afterMarkDone(requestId: string) {
  const request = await db.serviceRequest.findUnique({ where: { id: requestId }, include: { seeker: { select: { name: true, isSample: true } } } });
  if (!request?.seeker.isSample || request.status !== "AWAITING_CONFIRMATION" || !request.providerId) return;

  await db.serviceRequest.update({ where: { id: requestId }, data: { status: "COMPLETED", completedAt: new Date() } });
  await db.review.create({
    data: {
      requestId,
      reviewerId: request.seekerId,
      revieweeId: request.providerId,
      rating: 5,
      tags: "friendly,clear communicator",
      comment: "Showcase review: thanks for trying the full J-Ease flow!",
    },
  });
  await recomputeUserStats(db, request.providerId);
  await notify(
    request.providerId,
    `${first(request.seeker.name)} (showcase profile) confirmed “${request.title}” and gave you 5★`,
    `/requests/${requestId}`,
  );
}
