export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  sublabel?: string;
  href?: string;
  /** Match score shown on provider pins and used for their colour. */
  score?: number;
  kind: "provider" | "request" | "origin";
};

export type MapCircle = { lat: number; lng: number; radiusKm: number };

export type MapProps = {
  markers: MapMarker[];
  circle?: MapCircle;
  center?: [number, number];
  zoom?: number;
  height?: number;
  /** Lets the user click the map to choose a point. */
  onPick?: (point: { lat: number; lng: number }) => void;
  className?: string;
};
