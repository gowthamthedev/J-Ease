import type { MapMarker } from "@/components/map/types";
import { formatKm } from "@/lib/geo";
import type { MatchResult } from "@/lib/matching";

export function providerMarkers(results: MatchResult[]): MapMarker[] {
  return results.map((r) => ({
    id: r.candidate.userId,
    lat: r.candidate.lat,
    lng: r.candidate.lng,
    label: `${r.candidate.name} · ${r.score}`,
    sublabel: `${r.candidate.skill.name}, ${formatKm(r.distanceKm)} away`,
    href: `/providers/${r.candidate.userId}`,
    score: r.score,
    kind: "provider",
  }));
}
