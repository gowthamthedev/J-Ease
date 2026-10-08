import type { PrismaClient } from "@prisma/client";
import { findLocality } from "@/lib/geo";
import type { MatchRequest } from "@/lib/matching";

export const DEMO_REQUEST_TEXT = "Beginner guitar lessons, want to learn chords and a few Tamil songs";

export function nextWeekday(dow: number, from = new Date()): Date {
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7 || 7));
  return d;
}

/**
 * The showcase request: beginner guitar near Peelamedu next Saturday at 10 am
 * with a ₹300 budget. Used by the landing page preview and the tuning script.
 */
export async function buildDemoRequest(client: PrismaClient): Promise<MatchRequest | null> {
  const [guitar, priya] = await Promise.all([
    client.skill.findUnique({ where: { slug: "guitar" }, select: { id: true } }),
    client.user.findUnique({ where: { email: "priya@jease.test" }, select: { id: true, lat: true, lng: true } }),
  ]);
  if (!guitar) return null;
  const at = priya ?? findLocality("Peelamedu")!;
  return {
    skillId: guitar.id,
    text: DEMO_REQUEST_TEXT,
    lat: at.lat,
    lng: at.lng,
    mode: "IN_PERSON",
    preferredDate: nextWeekday(6),
    startMin: 600,
    durationMin: 60,
    budget: 300,
    urgency: "NORMAL",
    seekerId: priya?.id ?? null,
  };
}
