import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge, VehicleChips, VerifiedBadge } from "@/components/Badges";
import ListingToggle from "@/components/ListingToggle";
import ParkingImage from "@/components/ParkingImage";
import { requireUser } from "@/lib/auth";
import { describeAvailability } from "@/lib/availability";
import { formatINR, formatRange } from "@/lib/format";
import { listOwnerBookings } from "@/lib/services/bookings";
import { listOwnerParkings } from "@/lib/services/parkings";
import { getOwnerStats } from "@/lib/services/stats";

export const metadata: Metadata = { title: "Owner dashboard" };

export default async function DashboardPage() {
  const owner = await requireUser("/dashboard", "owner");
  const [stats, listings, bookings] = await Promise.all([
    getOwnerStats(owner.id),
    listOwnerParkings(owner.id),
    listOwnerBookings(owner.id, 30),
  ]);

  const tiles = [
    { label: "Earned this month", value: formatINR(stats.monthEarnings) },
    { label: "Total earnings", value: formatINR(stats.totalEarnings) },
    { label: "Upcoming bookings", value: stats.upcomingBookings },
    { label: "Active listings", value: `${stats.activeListings}/${listings.length}` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">
            Hi, {owner.name.split(" ")[0]} {owner.isVerified && <VerifiedBadge />}
          </h1>
          <p className="text-sm text-slate-500">Here&apos;s how your spaces are doing.</p>
        </div>
        <Link href="/dashboard/listings/new" className="btn btn-primary">+ Add parking spot</Link>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t.label}</p>
            <p className="mt-1 text-2xl font-bold">{t.value}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Bookings</h2>
        {bookings.length === 0 ? (
          <p className="card p-6 text-center text-sm text-slate-500">No bookings yet. They&apos;ll appear here as soon as someone books.</p>
        ) : (
          <div className="card divide-y divide-slate-100">
            {bookings.map((b) => (
              <Link key={b.id} href={`/bookings/${b.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-3 hover:bg-slate-50 sm:flex-nowrap">
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.customer?.name} · <span className="text-slate-500">{b.parking.title}</span></p>
                  <p className="text-sm text-slate-500">{formatRange(b.startTime, b.endTime)}{b.vehicleNumber && ` · ${b.vehicleNumber}`}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  <span className="w-16 text-right font-semibold">{formatINR(b.amount)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">My listings</h2>
        {listings.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="text-slate-600">You haven&apos;t listed a parking spot yet.</p>
            <Link href="/dashboard/listings/new" className="btn btn-primary mt-4">List your first spot</Link>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {listings.map((p) => (
              <div key={p.id} className="card flex gap-3 p-3">
                <ParkingImage src={p.images[0]} alt={p.title} className="size-20 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <Link href={`/parking/${p.id}`} className="block truncate font-semibold hover:text-brand-600">{p.title}</Link>
                  <p className="text-sm text-slate-500">
                    {formatINR(p.pricePerHour)}/hr · {p.totalSlots} {p.totalSlots === 1 ? "slot" : "slots"}
                  </p>
                  <p className="text-xs text-slate-500">{describeAvailability(p.availability)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <VehicleChips types={p.vehicleTypes} />
                    <ListingToggle id={p.id} isActive={p.isActive} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
