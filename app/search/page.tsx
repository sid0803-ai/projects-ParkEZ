import type { Metadata } from "next";
import MapView from "@/components/MapView";
import ParkingCard from "@/components/ParkingCard";
import SearchFilters from "@/components/SearchFilters";
import { DEFAULT_CENTER, DEFAULT_RADIUS_KM } from "@/lib/config";
import { formatINR } from "@/lib/format";
import { searchParkings } from "@/lib/services/parkings";
import { isVehicleType } from "@/lib/validators";

export const metadata: Metadata = { title: "Find parking" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const num = (v: string | undefined) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const lat = num(one(sp.lat)) ?? DEFAULT_CENTER.lat;
  const lng = num(one(sp.lng)) ?? DEFAULT_CENTER.lng;
  const vt = one(sp.vehicleType);
  const vehicleType = isVehicleType(vt) ? vt : undefined;
  const maxPrice = num(one(sp.maxPrice));
  const radiusKm = num(one(sp.radiusKm)) ?? DEFAULT_RADIUS_KM;
  const usingMyLocation = Boolean(one(sp.lat));

  const parkings = await searchParkings({ lat, lng, radiusKm, vehicleType, maxPrice });
  const markers = parkings.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: formatINR(p.pricePerHour), href: `/parking/${p.id}` }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Parking near {usingMyLocation ? "you" : "the pilot area"}</h1>
        <p className="text-sm text-slate-500">
          {parkings.length} {parkings.length === 1 ? "spot" : "spots"} within {radiusKm} km
        </p>
      </div>
      <SearchFilters vehicleType={vehicleType ?? ""} maxPrice={maxPrice ?? null} radiusKm={radiusKm} usingMyLocation={usingMyLocation} />

      <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
        <div className="order-2 space-y-3 lg:order-1">
          {parkings.length === 0 ? (
            <div className="card p-8 text-center text-slate-600">
              <p className="font-medium">No spots match these filters.</p>
              <p className="mt-1 text-sm">Try a larger distance or a higher price.</p>
            </div>
          ) : (
            parkings.map((p) => <ParkingCard key={p.id} parking={p} />)
          )}
        </div>
        <div className="order-1 lg:order-2">
          <MapView center={{ lat, lng }} markers={markers} className="h-56 lg:sticky lg:top-20 lg:h-[calc(100dvh-7rem)]" />
        </div>
      </div>
    </div>
  );
}
