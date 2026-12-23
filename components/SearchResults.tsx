"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/format";
import type { ParkingDTO } from "@/lib/types";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { ListIcon, MapIcon } from "./Icons";
import MapView from "./MapView";
import ParkingCard from "./ParkingCard";

/**
 * Phones: list OR map, switched by a floating button (like most map apps).
 * Desktop (lg+): list and a sticky map side by side.
 */
export default function SearchResults({ parkings, center }: { parkings: ParkingDTO[]; center: { lat: number; lng: number } }) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [view, setView] = useState<"list" | "map">("list");
  const markers = useMemo(
    () => parkings.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: formatINR(p.pricePerHour), href: `/parking/${p.id}` })),
    [parkings],
  );
  const showList = isDesktop || view === "list";
  const showMap = isDesktop || view === "map";

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
      {showList && (
        <div className="space-y-3">
          {parkings.length === 0 ? (
            <div className="card p-8 text-center text-slate-600">
              <p className="font-medium">No spots match these filters.</p>
              <p className="mt-1 text-sm">Try a larger distance or a higher price.</p>
            </div>
          ) : (
            parkings.map((p) => <ParkingCard key={p.id} parking={p} />)
          )}
          {/* room so the floating Map button never covers the last card */}
          <div className="h-14 lg:hidden" aria-hidden />
        </div>
      )}
      {showMap && (
        // Only mounted when visible: Google Maps renders blank tiles if created inside a hidden element.
        <MapView center={center} markers={markers} className="h-[calc(100dvh-15rem)] min-h-80 lg:sticky lg:top-20 lg:h-[calc(100dvh-7rem)]" />
      )}

      {!isDesktop && parkings.length > 0 && (
        <button
          onClick={() => setView(view === "list" ? "map" : "list")}
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white shadow-lg transition active:scale-95 sm:bottom-6"
        >
          {view === "list" ? <><MapIcon className="size-5" /> Map</> : <><ListIcon className="size-5" /> List</>}
        </button>
      )}
    </div>
  );
}
