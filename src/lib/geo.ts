export type LatLng = { lat: number; lng: number };

export type Locality = LatLng & { name: string; region: string };

/** Approximate centre points. Coimbatore and Chennai have neighbourhood-level detail. */
export const LOCALITIES: Locality[] = [
  // Coimbatore city
  { region: "Coimbatore", name: "Gandhipuram", lat: 11.0168, lng: 76.9658 },
  { region: "Coimbatore", name: "RS Puram", lat: 11.0089, lng: 76.9497 },
  { region: "Coimbatore", name: "Peelamedu", lat: 11.03, lng: 77.015 },
  { region: "Coimbatore", name: "Saibaba Colony", lat: 11.0257, lng: 76.942 },
  { region: "Coimbatore", name: "Race Course", lat: 11.0005, lng: 76.975 },
  { region: "Coimbatore", name: "Singanallur", lat: 10.999, lng: 77.028 },
  { region: "Coimbatore", name: "Saravanampatti", lat: 11.079, lng: 76.999 },
  { region: "Coimbatore", name: "Vadavalli", lat: 11.023, lng: 76.903 },
  { region: "Coimbatore", name: "Ganapathy", lat: 11.04, lng: 76.98 },
  { region: "Coimbatore", name: "Town Hall", lat: 10.995, lng: 76.961 },
  { region: "Coimbatore", name: "Kuniyamuthur", lat: 10.96, lng: 76.95 },
  { region: "Coimbatore", name: "Thudiyalur", lat: 11.08, lng: 76.94 },
  { region: "Coimbatore", name: "Podanur", lat: 10.965, lng: 76.98 },
  { region: "Coimbatore", name: "Hope College", lat: 11.028, lng: 77.023 },
  { region: "Coimbatore", name: "Kovaipudur", lat: 10.944, lng: 76.935 },
  { region: "Coimbatore", name: "Kalapatti", lat: 11.075, lng: 77.04 },

  // Chennai
  { region: "Chennai", name: "T. Nagar", lat: 13.0418, lng: 80.2341 },
  { region: "Chennai", name: "Anna Nagar", lat: 13.085, lng: 80.2101 },
  { region: "Chennai", name: "Adyar", lat: 13.0012, lng: 80.2565 },
  { region: "Chennai", name: "Velachery", lat: 12.9815, lng: 80.218 },
  { region: "Chennai", name: "Mylapore", lat: 13.0339, lng: 80.2619 },
  { region: "Chennai", name: "Egmore", lat: 13.0732, lng: 80.2609 },
  { region: "Chennai", name: "Guindy", lat: 13.0067, lng: 80.2206 },
  { region: "Chennai", name: "Porur", lat: 13.0382, lng: 80.1565 },
  { region: "Chennai", name: "Tambaram", lat: 12.9249, lng: 80.1 },
  { region: "Chennai", name: "Sholinganallur", lat: 12.901, lng: 80.2279 },
  { region: "Chennai", name: "Ambattur", lat: 13.1143, lng: 80.1548 },
  { region: "Chennai", name: "Perambur", lat: 13.1167, lng: 80.2333 },

  // Towns across Tamil Nadu
  { region: "Tamil Nadu", name: "Ariyalur", lat: 11.1401, lng: 79.0782 },
  { region: "Tamil Nadu", name: "Chengalpattu", lat: 12.6921, lng: 79.9707 },
  { region: "Tamil Nadu", name: "Cuddalore", lat: 11.748, lng: 79.7714 },
  { region: "Tamil Nadu", name: "Dharmapuri", lat: 12.1211, lng: 78.1582 },
  { region: "Tamil Nadu", name: "Dindigul", lat: 10.3673, lng: 77.9803 },
  { region: "Tamil Nadu", name: "Erode", lat: 11.341, lng: 77.7172 },
  { region: "Tamil Nadu", name: "Hosur", lat: 12.7409, lng: 77.8253 },
  { region: "Tamil Nadu", name: "Kallakurichi", lat: 11.7384, lng: 78.9639 },
  { region: "Tamil Nadu", name: "Kanchipuram", lat: 12.8342, lng: 79.7036 },
  { region: "Tamil Nadu", name: "Karaikudi", lat: 10.07, lng: 78.78 },
  { region: "Tamil Nadu", name: "Karur", lat: 10.9601, lng: 78.0766 },
  { region: "Tamil Nadu", name: "Krishnagiri", lat: 12.5266, lng: 78.215 },
  { region: "Tamil Nadu", name: "Kumbakonam", lat: 10.9617, lng: 79.3881 },
  { region: "Tamil Nadu", name: "Madurai", lat: 9.9252, lng: 78.1198 },
  { region: "Tamil Nadu", name: "Mayiladuthurai", lat: 11.1018, lng: 79.6522 },
  { region: "Tamil Nadu", name: "Mettupalayam", lat: 11.299, lng: 76.9346 },
  { region: "Tamil Nadu", name: "Nagapattinam", lat: 10.7672, lng: 79.8449 },
  { region: "Tamil Nadu", name: "Nagercoil", lat: 8.1833, lng: 77.4119 },
  { region: "Tamil Nadu", name: "Namakkal", lat: 11.2189, lng: 78.1677 },
  { region: "Tamil Nadu", name: "Ooty", lat: 11.4102, lng: 76.695 },
  { region: "Tamil Nadu", name: "Perambalur", lat: 11.2342, lng: 78.8807 },
  { region: "Tamil Nadu", name: "Pollachi", lat: 10.6589, lng: 77.0084 },
  { region: "Tamil Nadu", name: "Pudukkottai", lat: 10.3797, lng: 78.8205 },
  { region: "Tamil Nadu", name: "Ramanathapuram", lat: 9.3639, lng: 78.8395 },
  { region: "Tamil Nadu", name: "Ranipet", lat: 12.9224, lng: 79.3326 },
  { region: "Tamil Nadu", name: "Salem", lat: 11.6643, lng: 78.146 },
  { region: "Tamil Nadu", name: "Sivaganga", lat: 9.8433, lng: 78.4809 },
  { region: "Tamil Nadu", name: "Sivakasi", lat: 9.4533, lng: 77.8024 },
  { region: "Tamil Nadu", name: "Tenkasi", lat: 8.9594, lng: 77.3152 },
  { region: "Tamil Nadu", name: "Thanjavur", lat: 10.787, lng: 79.1378 },
  { region: "Tamil Nadu", name: "Theni", lat: 10.0104, lng: 77.4768 },
  { region: "Tamil Nadu", name: "Thoothukudi", lat: 8.7642, lng: 78.1348 },
  { region: "Tamil Nadu", name: "Tiruchirappalli", lat: 10.7905, lng: 78.7047 },
  { region: "Tamil Nadu", name: "Tirunelveli", lat: 8.7139, lng: 77.7567 },
  { region: "Tamil Nadu", name: "Tirupattur", lat: 12.4955, lng: 78.573 },
  { region: "Tamil Nadu", name: "Tiruppur", lat: 11.1085, lng: 77.3411 },
  { region: "Tamil Nadu", name: "Tiruvallur", lat: 13.1231, lng: 79.912 },
  { region: "Tamil Nadu", name: "Tiruvannamalai", lat: 12.2253, lng: 79.0747 },
  { region: "Tamil Nadu", name: "Tiruvarur", lat: 10.7661, lng: 79.6344 },
  { region: "Tamil Nadu", name: "Vellore", lat: 12.9165, lng: 79.1325 },
  { region: "Tamil Nadu", name: "Villupuram", lat: 11.9401, lng: 79.4861 },
  { region: "Tamil Nadu", name: "Virudhunagar", lat: 9.568, lng: 77.9624 },
];

export const REGIONS = ["Coimbatore", "Chennai", "Tamil Nadu"] as const;

/** Rough bounding box of Tamil Nadu (with a small margin). */
export const SERVICE_AREA = { name: "Tamil Nadu", minLat: 7.9, maxLat: 13.7, minLng: 76.1, maxLng: 80.5 } as const;

export function isInServiceArea(p: LatLng): boolean {
  return p.lat >= SERVICE_AREA.minLat && p.lat <= SERVICE_AREA.maxLat && p.lng >= SERVICE_AREA.minLng && p.lng <= SERVICE_AREA.maxLng;
}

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

/**
 * Snaps a point to a ~550 m grid so maps show someone's area, not their home.
 * Matching and distances still use the exact location.
 */
export function approximate(p: LatLng): LatLng {
  const step = 0.005;
  return { lat: Math.round(p.lat / step) * step, lng: Math.round(p.lng / step) * step };
}

export function formatKm(km: number): string {
  if (km < 1) return `${Math.max(100, Math.round(km * 10) * 100)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}
