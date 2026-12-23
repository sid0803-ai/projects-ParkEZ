import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VehicleChips, VerifiedBadge } from "@/components/Badges";
import { BackIcon } from "@/components/Icons";
import MapView from "@/components/MapView";
import MobileActionBar from "@/components/MobileActionBar";
import ParkingImage from "@/components/ParkingImage";
import { getCurrentUser } from "@/lib/auth";
import { describeAvailability } from "@/lib/availability";
import { formatINR } from "@/lib/format";
import { directionsUrl } from "@/lib/maps";
import { getParking, occupiedSlotsNow } from "@/lib/services/parkings";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const parking = await getParking((await params).id);
  return { title: parking?.title ?? "Parking" };
}

export default async function ParkingDetailsPage({ params }: Props) {
  const { id } = await params;
  const [parking, user] = await Promise.all([getParking(id), getCurrentUser()]);
  if (!parking) notFound();

  const freeNow = Math.max(0, parking.totalSlots - (await occupiedSlotsNow(id)));
  const isOwnListing = user?.id === parking.owner?.id;
  const memberSince = parking.owner
    ? new Date(parking.owner.memberSince).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/search" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand-600 active:bg-brand-50">
        <BackIcon className="size-4" /> Back to results
      </Link>

      {/* Swipeable gallery: CSS scroll-snap, no JS needed */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {(parking.images.length ? parking.images : [null]).map((src, i) => (
          <ParkingImage key={i} src={src} alt={`${parking.title} photo ${i + 1}`}
            className="aspect-[16/10] w-[88%] shrink-0 snap-center rounded-2xl sm:w-[70%]" />
        ))}
      </div>

      {!parking.isActive && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">This spot is currently not accepting bookings.</p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold sm:text-2xl">{parking.title}</h1>
          <p className="text-slate-600">{parking.address}</p>
          <div className="mt-2"><VehicleChips types={parking.vehicleTypes} /></div>
        </div>
        <div className="text-right">
          <p><span className="text-2xl font-bold">{formatINR(parking.pricePerHour)}</span><span className="text-slate-500">/hour</span></p>
          {parking.pricePerDay && <p className="text-sm text-slate-500">{formatINR(parking.pricePerDay)}/day max</p>}
        </div>
      </div>

      <dl className="card grid grid-cols-2 divide-x divide-slate-100 text-center">
        <div className="p-4">
          <dt className="text-xs uppercase tracking-wide text-slate-500">Hours</dt>
          <dd className="mt-1 font-semibold">{describeAvailability(parking.availability)}</dd>
        </div>
        <div className="p-4">
          <dt className="text-xs uppercase tracking-wide text-slate-500">Free right now</dt>
          <dd className={`mt-1 font-semibold ${freeNow ? "text-emerald-600" : "text-red-600"}`}>
            {freeNow} of {parking.totalSlots} {parking.totalSlots === 1 ? "slot" : "slots"}
          </dd>
        </div>
      </dl>

      {parking.description && <p className="whitespace-pre-line text-slate-700">{parking.description}</p>}

      {parking.owner && (
        <div className="card flex items-center gap-3 p-4">
          <div className="grid size-11 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
            {parking.owner.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              {parking.owner.name} {parking.owner.isVerified && <VerifiedBadge label="Verified owner" />}
            </p>
            <p className="text-sm text-slate-500">Space owner · on ParkEZ since {memberSince}</p>
          </div>
        </div>
      )}
      <p className="text-xs text-slate-500">The owner&apos;s phone number is shared with you once your booking is confirmed.</p>

      <div className="space-y-2">
        <MapView center={{ lat: parking.lat, lng: parking.lng }} zoom={16}
          markers={[{ id: parking.id, lat: parking.lat, lng: parking.lng, label: "P" }]} className="h-56" />
        <a href={directionsUrl(parking.lat, parking.lng)} target="_blank" rel="noreferrer" className="btn btn-secondary w-full sm:w-auto">
          🧭 Get directions
        </a>
      </div>

      <MobileActionBar>
        {isOwnListing ? (
          <p className="py-3 text-center text-sm text-slate-500">This is your listing.</p>
        ) : (
          <div className="flex items-center gap-4">
            <p className="shrink-0 sm:hidden">
              <span className="text-xl font-bold">{formatINR(parking.pricePerHour)}</span>
              <span className="text-sm text-slate-500">/hr</span>
            </p>
            {parking.isActive ? (
              <Link href={`/book/${parking.id}`} className="btn btn-primary btn-lg flex-1">Book this spot</Link>
            ) : (
              <button className="btn btn-primary btn-lg flex-1" disabled>Not available</button>
            )}
          </div>
        )}
      </MobileActionBar>
    </div>
  );
}
