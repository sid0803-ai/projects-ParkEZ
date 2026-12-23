import Link from "next/link";
import { describeAvailability } from "@/lib/availability";
import { formatINR } from "@/lib/format";
import type { ParkingDTO } from "@/lib/types";
import { VehicleChips } from "./Badges";
import ParkingImage from "./ParkingImage";

export default function ParkingCard({ parking }: { parking: ParkingDTO }) {
  return (
    <Link href={`/parking/${parking.id}`} className="card flex gap-3 overflow-hidden p-2.5 transition hover:border-brand-300 hover:shadow-md">
      <ParkingImage src={parking.images[0]} alt={parking.title} className="size-24 shrink-0 rounded-xl sm:size-28" />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <h3 className="truncate font-semibold">{parking.title}</h3>
        <p className="truncate text-sm text-slate-500">{parking.address}</p>
        <p className="mt-1 text-xs text-slate-500">
          {parking.distanceKm !== undefined && <>{parking.distanceKm} km away · </>}
          {describeAvailability(parking.availability)}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <VehicleChips types={parking.vehicleTypes} />
          <p className="whitespace-nowrap text-right">
            <span className="text-lg font-bold">{formatINR(parking.pricePerHour)}</span>
            <span className="text-xs text-slate-500">/hr</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
