import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VehicleChips, VerifiedBadge } from "@/components/Badges";
import MapView from "@/components/MapView";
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
    <div className="mx-auto max-w-3xl space-y-5 pb-24 sm:pb-0">
      <Link href="/search" className="text-sm font-medium text-brand-600">← Back to results</Link>

      {/* Swipeable gallery: CSS scroll-snap, no JS needed */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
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
          <h1 className="text-2xl font-bold">{parking.title}</h1>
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
        <a href={directionsUrl(parking.lat, parking.lng)} target="_blank" rel="noreferrer" className="text-sm font-medium text-brand-600">
          Open directions in Google Maps ↗
        </a>
      </div>

      {/* Sticky CTA on mobile */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white p-3 sm:static sm:border-0 sm:bg-transparent sm:p-0">
        {isOwnListing ? (
          <p className="text-center text-sm text-slate-500">This is your listing.</p>
        ) : parking.isActive ? (
          <Link href={`/book/${parking.id}`} className="btn btn-primary btn-lg w-full">Book this spot</Link>
        ) : (
          <button className="btn btn-primary btn-lg w-full" disabled>Not available</button>
        )}
      </div>
    </div>
  );
}
