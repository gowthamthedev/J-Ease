"use client";

import dynamic from "next/dynamic";
import type { MapProps } from "./types";

// Leaflet touches `window`, so the map only ever renders in the browser.
const MapCanvas = dynamic(() => import("./MapCanvas"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[var(--radius-panel)] bg-loom-50" />,
});

export function AreaMap(props: MapProps) {
  return (
    <div style={{ height: props.height ?? 320 }} className={props.className}>
      <MapCanvas {...props} className={undefined} />
    </div>
  );
}
