import type { MapMarker } from "@/components/map/types";
import { approximate, formatKm } from "@/lib/geo";
import type { MatchResult } from "@/lib/matching";

/** Pins for other people: shown at an approximate spot to protect home locations. */
export function providerMarkers(results: MatchResult[]): MapMarker[] {
  return results.map((r) => ({
    id: r.candidate.userId,
    ...approximate(r.candidate),
    label: `${r.candidate.name} · ${r.score}`,
    sublabel: `${r.candidate.skill.name}, ${formatKm(r.distanceKm)} away`,
    href: `/providers/${r.candidate.userId}`,
    score: r.score,
    kind: "provider",
  }));
}
