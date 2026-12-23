"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

const PRICE_OPTIONS = [20, 30, 50, 100];
const RADIUS_OPTIONS = [1, 2, 5, 10];

/** Filters live in the URL, so results are shareable and the server renders them directly. */
export default function SearchFilters(props: { vehicleType: string; maxPrice: number | null; radiusKm: number; usingMyLocation: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  function update(changes: Record<string, string | number | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, String(v));
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  function locate() {
    setGeoError(null);
    if (!navigator.geolocation) return setGeoError("Location isn't available on this device.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        update({ lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) });
      },
      () => {
        setLocating(false);
        setGeoError("Allow location access to search near you.");
      },
      { timeout: 10000 },
    );
  }

  const select = "input select-pill min-h-10 rounded-full py-1.5 pl-4 pr-9 text-base sm:text-sm";

  return (
    <div className={`space-y-2 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="flex gap-2">
        <button className={`chip ${props.usingMyLocation ? "chip-active" : ""}`} onClick={locate} disabled={locating}>
          📍 {locating ? "Locating…" : "Near me"}
        </button>
        <div className="flex flex-1 rounded-full border border-slate-300 bg-white p-0.5" role="group" aria-label="Vehicle type">
          {[["", "All"], ["car", "🚗 Car"], ["bike", "🏍️ Bike"]].map(([v, label]) => (
            <button key={v} onClick={() => update({ vehicleType: v })} aria-pressed={props.vehicleType === v}
              className={`min-h-9 flex-1 rounded-full px-2 text-sm font-medium transition ${props.vehicleType === v ? "bg-brand-600 text-white" : "text-slate-700"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <select aria-label="Maximum price per hour" className={`${select} sm:w-auto`} value={props.maxPrice ?? ""} onChange={(e) => update({ maxPrice: e.target.value })}>
          <option value="">Any price</option>
          {PRICE_OPTIONS.map((p) => <option key={p} value={p}>Up to ₹{p}/hr</option>)}
        </select>
        <select aria-label="Distance" className={`${select} sm:w-auto`} value={props.radiusKm} onChange={(e) => update({ radiusKm: e.target.value })}>
          {RADIUS_OPTIONS.map((r) => <option key={r} value={r}>Within {r} km</option>)}
        </select>
      </div>
      {geoError && <p className="text-sm text-red-600">{geoError}</p>}
    </div>
  );
}
