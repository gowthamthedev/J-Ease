import { LOCALITIES } from "../../src/lib/geo";

/** Every J-Ease locality projected into a 760×980 box (Tamil Nadu's shape emerges from the points). */
const minLat = 8.0, maxLat = 13.4, minLng = 76.4, maxLng = 80.5;
export const PLACES = LOCALITIES.map((l) => ({
  name: l.name,
  region: l.region,
  x: ((l.lng - minLng) / (maxLng - minLng)) * 760,
  y: ((maxLat - l.lat) / (maxLat - minLat)) * 980,
}));
