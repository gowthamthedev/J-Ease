/**
 * Request lifecycle rules. Pure functions: given a snapshot of a request and
 * who is acting, decide whether an action is allowed and what it leads to.
 *
 *   OPEN ──provider accepts invite / seeker accepts offer──▶ ACCEPTED
 *   ACCEPTED ──provider marks work done──▶ AWAITING_CONFIRMATION
 *   AWAITING_CONFIRMATION ──seeker confirms──▶ COMPLETED ──▶ both review
 *   OPEN | ACCEPTED ──seeker cancels──▶ CANCELLED
 */
import type { MatchStatus, RequestStatus } from "@/lib/constants";

export const ACTIONS = [
  "ACCEPT_INVITE",
  "DECLINE_INVITE",
  "ACCEPT_OFFER",
  "DECLINE_OFFER",
  "MARK_DONE",
  "CONFIRM",
  "CANCEL",
  "REVIEW",
  "ENDORSE",
] as const;
export type RequestAction = (typeof ACTIONS)[number];

export type RequestSnapshot = {
  status: RequestStatus;
  seekerId: string;
  providerId: string | null;
  matches: { providerId: string; status: MatchStatus }[];
  reviews: { reviewerId: string }[];
};

export type Verdict = { ok: true } | { ok: false; error: string };

const deny = (error: string): Verdict => ({ ok: false, error });
const allow: Verdict = { ok: true };

/**
 * @param target provider whose match the action concerns (seeker accepting
 *               or declining an offer). Defaults to the actor for providers.
 */
export function canPerform(r: RequestSnapshot, actorId: string, action: RequestAction, target?: string): Verdict {
  const isSeeker = actorId === r.seekerId;
  const isProvider = r.providerId !== null && actorId === r.providerId;

  switch (action) {
    case "ACCEPT_INVITE":
    case "DECLINE_INVITE": {
      if (r.status !== "OPEN") return deny("This request is no longer open.");
      const match = r.matches.find((m) => m.providerId === actorId);
      if (!match || match.status !== "INVITED") return deny("You don't have a pending invite for this request.");
      return allow;
    }
    case "ACCEPT_OFFER":
    case "DECLINE_OFFER": {
      if (!isSeeker) return deny("Only the person who posted the request can answer offers.");
      if (r.status !== "OPEN") return deny("This request is no longer open.");
      const match = r.matches.find((m) => m.providerId === target);
      if (!match || match.status !== "OFFERED") return deny("That offer is no longer available.");
      return allow;
    }
    case "MARK_DONE":
      if (!isProvider) return deny("Only the person doing the job can mark it done.");
      if (r.status !== "ACCEPTED") return deny("The job has to be accepted and not yet finished.");
      return allow;
    case "CONFIRM":
      if (!isSeeker) return deny("Only the person who posted the request can confirm it's done.");
      if (r.status !== "AWAITING_CONFIRMATION") return deny("The provider hasn't marked this job as done yet.");
      return allow;
    case "CANCEL":
      if (!isSeeker) return deny("Only the person who posted the request can cancel it.");
      if (r.status !== "OPEN" && r.status !== "ACCEPTED") return deny("This request can't be cancelled any more.");
      return allow;
    case "REVIEW":
      if (r.status !== "COMPLETED") return deny("You can leave a review once the job is completed.");
      if (!isSeeker && !isProvider) return deny("Only the two people involved can review this job.");
      if (r.reviews.some((rv) => rv.reviewerId === actorId)) return deny("You've already reviewed this job.");
      return allow;
    case "ENDORSE":
      if (!isSeeker) return deny("Only the person who received the help can endorse the skill.");
      if (r.status !== "COMPLETED") return deny("You can endorse a skill once the job is completed.");
      return allow;
  }
}

/** Request status after a successful action (unchanged for the rest). */
export function nextStatus(current: RequestStatus, action: RequestAction): RequestStatus {
  switch (action) {
    case "ACCEPT_INVITE":
    case "ACCEPT_OFFER":
      return "ACCEPTED";
    case "MARK_DONE":
      return "AWAITING_CONFIRMATION";
    case "CONFIRM":
      return "COMPLETED";
    case "CANCEL":
      return "CANCELLED";
    default:
      return current;
  }
}

/** Index of the last finished step on the 5-step timeline. */
export function timelineStep(r: Pick<RequestSnapshot, "status" | "seekerId" | "matches" | "reviews">): number {
  if (r.status === "COMPLETED") return r.reviews.some((rv) => rv.reviewerId === r.seekerId) ? 4 : 3;
  if (r.status === "ACCEPTED" || r.status === "AWAITING_CONFIRMATION") return 2;
  return r.matches.some((m) => m.status !== "DECLINED" && m.status !== "CLOSED") ? 1 : 0;
}
