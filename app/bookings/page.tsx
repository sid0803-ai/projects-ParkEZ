import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/Badges";
import ParkingImage from "@/components/ParkingImage";
import { requireUser } from "@/lib/auth";
import { formatINR, formatRange } from "@/lib/format";
import { listUserBookings } from "@/lib/services/bookings";

export const metadata: Metadata = { title: "My bookings" };

export default async function MyBookingsPage() {
  const user = await requireUser("/bookings");
  const bookings = await listUserBookings(user.id);
  const now = Date.now();
  const upcoming = bookings.filter((b) => (b.status === "booked" || b.status === "pending_payment") && new Date(b.endTime).getTime() > now);
  const past = bookings.filter((b) => !upcoming.includes(b));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">My bookings</h1>
      {bookings.length === 0 && (
        <div className="card p-8 text-center">
          <p className="text-slate-600">You haven&apos;t booked any parking yet.</p>
          <Link href="/search" className="btn btn-primary mt-4">Find parking</Link>
        </div>
      )}
      {[["Upcoming", upcoming], ["Past", past]].map(([title, list]) =>
        (list as typeof bookings).length ? (
          <section key={title as string} className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title as string}</h2>
            {(list as typeof bookings).map((b) => (
              <Link key={b.id} href={`/bookings/${b.id}`} className="card flex gap-3 p-3 hover:border-brand-300">
                <ParkingImage src={b.parking.image} alt={b.parking.title} className="size-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-semibold">{b.parking.title}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-sm text-slate-600">{formatRange(b.startTime, b.endTime)}</p>
                  <p className="text-sm text-slate-500">{b.code} · {formatINR(b.amount)}</p>
                </div>
              </Link>
            ))}
          </section>
        ) : null,
      )}
    </div>
  );
}
