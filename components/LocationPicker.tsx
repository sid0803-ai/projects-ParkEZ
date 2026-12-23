"use client";

import { useEffect, useRef, useState } from "react";
import { MAP_ID, MAPS_KEY, loadGoogleMaps } from "@/lib/maps";

type LatLng = { lat: number; lng: number };

/**
 * Owner picks the exact spot: tap the map or drag the pin. "Use my location" works with or without a
 * Maps key; without one, coordinates can be typed in (e.g. copied from Google Maps).
 */
export default function LocationPicker({ value, onChange }: { value: LatLng; onChange: (v: LatLng) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const initial = useRef(value);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!MAPS_KEY || !el.current) return;
    let cancelled = false;
    (async () => {
      await loadGoogleMaps();
      const { Map } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
      const { AdvancedMarkerElement } = (await google.maps.importLibrary("marker")) as google.maps.MarkerLibrary;
      if (cancelled || !el.current) return;
      const map = new Map(el.current, {
        center: initial.current,
        zoom: 17,
        mapId: MAP_ID,
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
      });
      const marker = new AdvancedMarkerElement({ map, position: initial.current, gmpDraggable: true, title: "Parking location" });
      const emit = (p: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined) => {
        if (!p) return;
        const lat = typeof p.lat === "function" ? p.lat() : p.lat;
        const lng = typeof p.lng === "function" ? p.lng() : p.lng;
        onChangeRef.current({ lat: +lat.toFixed(6), lng: +lng.toFixed(6) });
      };
      marker.addListener("dragend", () => emit(marker.position as google.maps.LatLngLiteral));
      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        marker.position = e.latLng;
        emit(e.latLng);
      });
      mapRef.current = map;
      markerRef.current = marker;
    })().catch(() => {});
    return () => {
      cancelled = true;
      if (markerRef.current) markerRef.current.map = null;
    };
  }, []);

  // Keep the pin in sync when coordinates change from outside the map (GPS button, typed values).
  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.position = value;
      mapRef.current.panTo(value);
    }
  }, [value]);

  function useMyLocation() {
    if (!navigator.geolocation) return setGeoError("Location is not supported on this device");
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange({ lat: +pos.coords.latitude.toFixed(6), lng: +pos.coords.longitude.toFixed(6) });
      },
      () => {
        setLocating(false);
        setGeoError("Couldn't get your location. Please allow location access.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="space-y-2">
      {MAPS_KEY ? (
        <div ref={el} className="h-64 w-full overflow-hidden rounded-xl bg-slate-200" />
      ) : (
        <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">
          Stand at your parking spot and tap <b>Use my current location</b>, or paste coordinates from Google Maps.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-secondary" onClick={useMyLocation} disabled={locating}>
          📍 {locating ? "Locating…" : "Use my current location"}
        </button>
        {MAPS_KEY && <span className="text-xs text-slate-500">or tap the map / drag the pin</span>}
      </div>
      {geoError && <p className="text-sm text-red-600">{geoError}</p>}
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-slate-500">
          Latitude
          <input className="input mt-1" inputMode="decimal" value={value.lat}
            onChange={(e) => onChange({ ...value, lat: Number(e.target.value) || 0 })} />
        </label>
        <label className="text-xs text-slate-500">
          Longitude
          <input className="input mt-1" inputMode="decimal" value={value.lng}
            onChange={(e) => onChange({ ...value, lng: Number(e.target.value) || 0 })} />
        </label>
      </div>
    </div>
  );
}
