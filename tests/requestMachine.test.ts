import { describe, expect, it } from "vitest";
import { ACTIONS, canPerform, nextStatus, timelineStep, type RequestSnapshot } from "@/lib/requestMachine";

const base: RequestSnapshot = {
  status: "OPEN",
  seekerId: "seeker",
  providerId: null,
  matches: [
    { providerId: "invited", status: "INVITED" },
    { providerId: "offerer", status: "OFFERED" },
    { providerId: "declined", status: "DECLINED" },
  ],
  reviews: [],
};
const accepted: RequestSnapshot = { ...base, status: "ACCEPTED", providerId: "invited" };
const awaiting: RequestSnapshot = { ...accepted, status: "AWAITING_CONFIRMATION" };
const completed: RequestSnapshot = { ...accepted, status: "COMPLETED" };

const ok = (r: RequestSnapshot, actor: string, action: (typeof ACTIONS)[number], target?: string) =>
  canPerform(r, actor, action, target).ok;

describe("legal transitions", () => {
  it("lets an invited provider accept or decline", () => {
    expect(ok(base, "invited", "ACCEPT_INVITE")).toBe(true);
    expect(ok(base, "invited", "DECLINE_INVITE")).toBe(true);
  });

  it("lets the seeker accept or decline an offer", () => {
    expect(ok(base, "seeker", "ACCEPT_OFFER", "offerer")).toBe(true);
    expect(ok(base, "seeker", "DECLINE_OFFER", "offerer")).toBe(true);
  });

  it("walks accepted → done → confirmed → reviewed", () => {
    expect(ok(accepted, "invited", "MARK_DONE")).toBe(true);
    expect(ok(awaiting, "seeker", "CONFIRM")).toBe(true);
    expect(ok(completed, "seeker", "REVIEW")).toBe(true);
    expect(ok(completed, "invited", "REVIEW")).toBe(true);
    expect(ok(completed, "seeker", "ENDORSE")).toBe(true);
  });

  it("lets the seeker cancel while open or accepted", () => {
    expect(ok(base, "seeker", "CANCEL")).toBe(true);
    expect(ok(accepted, "seeker", "CANCEL")).toBe(true);
  });

  it("computes the next status", () => {
    expect(nextStatus("OPEN", "ACCEPT_INVITE")).toBe("ACCEPTED");
    expect(nextStatus("OPEN", "ACCEPT_OFFER")).toBe("ACCEPTED");
    expect(nextStatus("ACCEPTED", "MARK_DONE")).toBe("AWAITING_CONFIRMATION");
    expect(nextStatus("AWAITING_CONFIRMATION", "CONFIRM")).toBe("COMPLETED");
    expect(nextStatus("ACCEPTED", "CANCEL")).toBe("CANCELLED");
    expect(nextStatus("OPEN", "DECLINE_INVITE")).toBe("OPEN");
  });
});

describe("illegal transitions and wrong actors", () => {
  it("rejects strangers and the wrong role", () => {
    expect(ok(base, "stranger", "ACCEPT_INVITE")).toBe(false);
    expect(ok(base, "declined", "ACCEPT_INVITE")).toBe(false);
    expect(ok(base, "seeker", "ACCEPT_INVITE")).toBe(false);
    expect(ok(base, "invited", "ACCEPT_OFFER", "offerer")).toBe(false);
    expect(ok(accepted, "seeker", "MARK_DONE")).toBe(false);
    expect(ok(awaiting, "invited", "CONFIRM")).toBe(false);
    expect(ok(base, "invited", "CANCEL")).toBe(false);
    expect(ok(completed, "stranger", "REVIEW")).toBe(false);
    expect(ok(completed, "invited", "ENDORSE")).toBe(false);
  });

  it("rejects actions in the wrong state", () => {
    expect(ok(accepted, "invited", "ACCEPT_INVITE")).toBe(false);
    expect(ok(base, "seeker", "CONFIRM")).toBe(false);
    expect(ok(accepted, "seeker", "CONFIRM")).toBe(false);
    expect(ok(awaiting, "invited", "MARK_DONE")).toBe(false);
    expect(ok(awaiting, "seeker", "CANCEL")).toBe(false);
    expect(ok(completed, "seeker", "CANCEL")).toBe(false);
    expect(ok(awaiting, "seeker", "REVIEW")).toBe(false);
    expect(ok({ ...base, status: "CANCELLED" }, "invited", "ACCEPT_INVITE")).toBe(false);
  });

  it("rejects offers that don't exist and double reviews", () => {
    expect(ok(base, "seeker", "ACCEPT_OFFER", "invited")).toBe(false);
    expect(ok({ ...completed, reviews: [{ reviewerId: "seeker" }] }, "seeker", "REVIEW")).toBe(false);
  });

  it("explains why an action is rejected", () => {
    const verdict = canPerform(accepted, "seeker", "MARK_DONE");
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.error).toMatch(/person doing the job/);
  });
});

describe("timelineStep", () => {
  it("tracks progress through the five steps", () => {
    expect(timelineStep({ ...base, matches: [] })).toBe(0);
    expect(timelineStep(base)).toBe(1);
    expect(timelineStep(accepted)).toBe(2);
    expect(timelineStep(completed)).toBe(3);
    expect(timelineStep({ ...completed, reviews: [{ reviewerId: "seeker" }] })).toBe(4);
  });
});
