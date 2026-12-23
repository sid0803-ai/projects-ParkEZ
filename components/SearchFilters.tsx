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
    navigator.geolocation.getCurrentPosition(
      (pos) => update({ lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) }),
      () => setGeoError("Allow location access to search near you."),
      { timeout: 10000 },
    );
  }

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition ${active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`;

  return (
    <div className={`space-y-2 ${pending ? "opacity-60" : ""}`}>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button className={chip(props.usingMyLocation)} onClick={locate}>📍 Near me</button>
        <span className="mx-1 w-px shrink-0 bg-slate-200" />
        {[["", "All"], ["car", "🚗 Car"], ["bike", "🏍️ Bike"]].map(([v, label]) => (
          <button key={v} className={chip(props.vehicleType === v)} onClick={() => update({ vehicleType: v })}>{label}</button>
        ))}
        <span className="mx-1 w-px shrink-0 bg-slate-200" />
        <select
          aria-label="Maximum price per hour"
          className={chip(props.maxPrice !== null)}
          value={props.maxPrice ?? ""}
          onChange={(e) => update({ maxPrice: e.target.value })}
        >
          <option value="">Any price</option>
          {PRICE_OPTIONS.map((p) => <option key={p} value={p}>Up to ₹{p}/hr</option>)}
        </select>
        <select
          aria-label="Distance"
          className={chip(false)}
          value={props.radiusKm}
          onChange={(e) => update({ radiusKm: e.target.value })}
        >
          {RADIUS_OPTIONS.map((r) => <option key={r} value={r}>Within {r} km</option>)}
        </select>
      </div>
      {geoError && <p className="text-sm text-red-600">{geoError}</p>}
    </div>
  );
}
