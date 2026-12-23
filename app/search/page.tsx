import type { Metadata } from "next";
import SearchFilters from "@/components/SearchFilters";
import SearchResults from "@/components/SearchResults";
import { DEFAULT_CENTER, DEFAULT_RADIUS_KM } from "@/lib/config";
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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Parking near {usingMyLocation ? "you" : "the pilot area"}</h1>
        <p className="text-sm text-slate-500">
          {parkings.length} {parkings.length === 1 ? "spot" : "spots"} within {radiusKm} km
        </p>
      </div>
      <SearchFilters vehicleType={vehicleType ?? ""} maxPrice={maxPrice ?? null} radiusKm={radiusKm} usingMyLocation={usingMyLocation} />
      <SearchResults parkings={parkings} center={{ lat, lng }} />
    </div>
  );
}
