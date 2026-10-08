"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { MAP_CENTER, MAP_ZOOM } from "@/lib/constants";
import type { MapMarker, MapProps } from "./types";

function pinClass(m: MapMarker) {
  if (m.kind === "request") return "jease-pin jease-pin--request";
  if (m.kind === "origin") return "jease-pin jease-pin--origin";
  const s = m.score ?? 0;
  return `jease-pin ${s >= 80 ? "jease-pin--high" : s >= 65 ? "jease-pin--mid" : "jease-pin--low"}`;
}

/** HTML pins instead of image icons: no asset paths to break, and they can show the score. */
function iconFor(m: MapMarker) {
  const text = m.kind === "provider" && m.score !== undefined ? String(m.score) : m.kind === "request" ? "★" : "";
  return L.divIcon({
    className: "",
    html: `<span class="${pinClass(m)}"><span>${text}</span></span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -30],
  });
}

function FitToContent({ markers, circle }: Pick<MapProps, "markers" | "circle">) {
  const map = useMap();
  useEffect(() => {
    const points: L.LatLngExpression[] = markers.map((m) => [m.lat, m.lng]);
    if (circle) {
      const bounds = L.latLng(circle.lat, circle.lng).toBounds(circle.radiusKm * 2000);
      points.push(bounds.getNorthWest(), bounds.getSouthEast());
    }
    if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [28, 28], maxZoom: 15 });
    else if (points.length === 1) map.setView(points[0], 14);
  }, [map, markers, circle]);
  return null;
}

function ClickToPick({ onPick, center }: { onPick: NonNullable<MapProps["onPick"]>; center?: [number, number] }) {
  const map = useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  const [lat, lng] = center ?? [];
  // Follow the chosen point (e.g. after picking an area from the dropdown).
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    // Zoom in to street level the first time a real spot is chosen from the state-wide view.
    if (map.getZoom() < 11) map.setView([lat, lng], 13);
    else map.panTo([lat, lng]);
  }, [map, lat, lng]);
  return null;
}

export default function MapCanvas({ markers, circle, center, zoom = MAP_ZOOM, height = 320, onPick, className }: MapProps) {
  const [tilesFailed, setTilesFailed] = useState(false);
  const icons = useMemo(() => new Map(markers.map((m) => [m.id, iconFor(m)])), [markers]);

  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-panel)] border border-line ${className ?? ""}`} style={{ height }}>
      <MapContainer
        center={center ?? MAP_CENTER}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full"
        attributionControl
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          eventHandlers={{ tileerror: () => setTilesFailed(true) }}
        />
        {circle && (
          <Circle
            center={[circle.lat, circle.lng]}
            radius={circle.radiusKm * 1000}
            pathOptions={{ color: "#1128a6", weight: 1.5, fillColor: "#1128a6", fillOpacity: 0.06, dashArray: "6 6" }}
          />
        )}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={icons.get(m.id)!} zIndexOffset={m.kind === "provider" ? 0 : 500}>
            <Popup>
              <div className="min-w-36 font-sans">
                <p className="font-semibold text-ink">{m.label}</p>
                {m.sublabel && <p className="text-xs text-muted">{m.sublabel}</p>}
                {m.href && (
                  <Link href={m.href} className="mt-1 inline-block text-xs font-semibold text-loom-600">
                    Open profile
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
        {!onPick && <FitToContent markers={markers} circle={circle} />}
        {onPick && <ClickToPick onPick={onPick} center={center} />}
      </MapContainer>
      {tilesFailed && (
        <p className="pointer-events-none absolute inset-x-3 top-3 z-[500] rounded-[var(--radius-field)] bg-surface/95 px-3 py-2 text-xs text-muted shadow">
          Map tiles couldn&apos;t load (no internet?). Pins are still in the right places relative to each other.
        </p>
      )}
    </div>
  );
}
