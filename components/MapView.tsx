"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAP_ID, MAPS_KEY, loadGoogleMaps } from "@/lib/maps";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href?: string;
}

/** Map with price-pill markers. Falls back to a friendly placeholder when no API key is configured. */
export default function MapView({
  center,
  markers,
  className = "",
  zoom = 14,
}: {
  center: { lat: number; lng: number };
  markers: MapMarker[];
  className?: string;
  zoom?: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [error, setError] = useState<string | null>(MAPS_KEY ? null : "Map preview needs a Google Maps API key.");

  useEffect(() => {
    if (!MAPS_KEY || !el.current) return;
    let cancelled = false;
    const placed: google.maps.marker.AdvancedMarkerElement[] = [];

    (async () => {
      try {
        await loadGoogleMaps();
        const { Map } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
        const { AdvancedMarkerElement } = (await google.maps.importLibrary("marker")) as google.maps.MarkerLibrary;
        if (cancelled || !el.current) return;

        const map = new Map(el.current, {
          center,
          zoom,
          mapId: MAP_ID,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
        });
        const bounds = new google.maps.LatLngBounds(center);

        for (const m of markers) {
          const pill = document.createElement("div");
          pill.className = "rounded-full bg-brand-600 px-2 py-1 text-xs font-bold text-white shadow-md ring-2 ring-white";
          pill.textContent = m.label;
          const marker = new AdvancedMarkerElement({ map, position: { lat: m.lat, lng: m.lng }, content: pill, title: m.label });
          if (m.href) marker.addListener("click", () => router.push(m.href!));
          placed.push(marker);
          bounds.extend({ lat: m.lat, lng: m.lng });
        }
        if (markers.length > 1) map.fitBounds(bounds, 48);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();

    return () => {
      cancelled = true;
      placed.forEach((m) => (m.map = null));
    };
  }, [center, markers, zoom, router]);

  if (error) {
    return (
      <div className={`grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-100 p-4 text-center text-sm text-slate-500 ${className}`}>
        {error}
      </div>
    );
  }
  return <div ref={el} className={`overflow-hidden rounded-2xl bg-slate-200 ${className}`} />;
}
