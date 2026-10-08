export type LatLng = { lat: number; lng: number };

export type Locality = LatLng & { name: string };

/** Neighbourhoods of Coimbatore with approximate centre points. */
export const LOCALITIES: Locality[] = [
  { name: "Gandhipuram", lat: 11.0168, lng: 76.9658 },
  { name: "RS Puram", lat: 11.0089, lng: 76.9497 },
  { name: "Peelamedu", lat: 11.03, lng: 77.015 },
  { name: "Saibaba Colony", lat: 11.0257, lng: 76.942 },
  { name: "Race Course", lat: 11.0005, lng: 76.975 },
  { name: "Singanallur", lat: 10.999, lng: 77.028 },
  { name: "Saravanampatti", lat: 11.079, lng: 76.999 },
  { name: "Vadavalli", lat: 11.023, lng: 76.903 },
  { name: "Ganapathy", lat: 11.04, lng: 76.98 },
  { name: "Town Hall", lat: 10.995, lng: 76.961 },
  { name: "Kuniyamuthur", lat: 10.96, lng: 76.95 },
  { name: "Thudiyalur", lat: 11.08, lng: 76.94 },
  { name: "Podanur", lat: 10.965, lng: 76.98 },
  { name: "Hope College", lat: 11.028, lng: 77.023 },
];

export function findLocality(name: string): Locality | undefined {
  return LOCALITIES.find((l) => l.name.toLowerCase() === name.trim().toLowerCase());
}

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two points in kilometres. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearestLocality(point: LatLng): Locality {
  let best = LOCALITIES[0];
  let bestDist = Infinity;
  for (const loc of LOCALITIES) {
    const d = distanceKm(point, loc);
    if (d < bestDist) {
      best = loc;
      bestDist = d;
    }
  }
  return best;
}

export function formatKm(km: number): string {
  if (km < 1) return `${Math.max(100, Math.round(km * 10) * 100)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}
