import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge, VerifiedBadge } from "@/components/Badges";
import BookingActions from "@/components/BookingActions";
import ParkingImage from "@/components/ParkingImage";
import StepIndicator from "@/components/StepIndicator";
import { requireUser } from "@/lib/auth";
import { formatDateTime, formatINR } from "@/lib/format";
import { directionsUrl } from "@/lib/maps";
import { getBookingForViewer } from "@/lib/services/bookings";

export const metadata: Metadata = { title: "Booking" };

const CANCEL_TEXT: Record<string, string> = {
  payment_timeout: "Payment wasn't completed in time, so this booking expired.",
  cancelled_by_user: "You cancelled this booking.",
  cancelled_by_user_refund_due: "You cancelled this booking. Your refund will be processed within 5–7 working days.",
  slot_taken_refund_due: "The slot was taken while you were paying. Your payment will be refunded within 5–7 working days.",
};

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/bookings/${id}`);
  const booking = await getBookingForViewer(id, user.id);
  if (!booking) notFound();
  const justConfirmed = (await searchParams).confirmed === "1" && booking.status === "booked";
  const isCustomer = !booking.customer;
  const canCancel = isCustomer && (booking.status === "pending_payment" || (booking.status === "booked" && new Date(booking.startTime).getTime() > Date.now()));

  return (
    <div className="mx-auto max-w-lg space-y-5">
      {justConfirmed && <StepIndicator current={3} />}

      {booking.status === "booked" ? (
        <div className="rounded-2xl bg-emerald-600 p-6 text-center text-white">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-white/20 text-2xl">✓</div>
          <h1 className="mt-3 text-xl font-bold">{justConfirmed ? "Booking confirmed!" : "Your booking is confirmed"}</h1>
          <p className="mt-1 text-emerald-50">Show this reference at the spot if asked</p>
          <p className="mt-3 inline-block rounded-xl bg-white px-4 py-2 font-mono text-2xl font-bold tracking-wider text-emerald-700">{booking.code}</p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Booking {booking.code}</h1>
          <StatusBadge status={booking.status} />
        </div>
      )}

      {booking.status === "cancelled" && booking.cancelReason && CANCEL_TEXT[booking.cancelReason] && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{CANCEL_TEXT[booking.cancelReason]}</p>
      )}

      <div className="card overflow-hidden">
        <ParkingImage src={booking.parking.image} alt={booking.parking.title} className="h-36 w-full" />
        <div className="p-4">
          <Link href={`/parking/${booking.parking.id}`} className="font-semibold hover:text-brand-600">{booking.parking.title}</Link>
          <p className="text-sm text-slate-600">{booking.parking.address}</p>
          <a href={directionsUrl(booking.parking.lat, booking.parking.lng)} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-medium text-brand-600">
            Get directions ↗
          </a>
        </div>
        <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
          {[
            ["From", formatDateTime(booking.startTime)],
            ["Until", formatDateTime(booking.endTime)],
            ["Vehicle", `${booking.vehicleType === "car" ? "Car" : "Bike"}${booking.vehicleNumber ? ` · ${booking.vehicleNumber}` : ""}`],
            ["Amount", formatINR(booking.amount)],
            ...(booking.payment?.paidAt ? [["Paid", `${formatDateTime(booking.payment.paidAt)}${booking.payment.provider === "mock" ? " (test)" : ""}`]] : []),
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {booking.ownerContact && (
        <div className="card flex items-center justify-between gap-3 p-4">
          <div>
            <p className="flex items-center gap-2 font-semibold">{booking.ownerContact.name} <VerifiedBadge /></p>
            <p className="text-sm text-slate-500">Space owner</p>
          </div>
          <a href={`tel:+91${booking.ownerContact.phone}`} className="btn btn-secondary">📞 Call</a>
        </div>
      )}
      {booking.customer && (
        <div className="card flex items-center justify-between gap-3 p-4">
          <div>
            <p className="font-semibold">{booking.customer.name}</p>
            <p className="text-sm text-slate-500">Customer</p>
          </div>
          <a href={`tel:+91${booking.customer.phone}`} className="btn btn-secondary">📞 Call</a>
        </div>
      )}

      {isCustomer && (
        <BookingActions bookingId={booking.id} amount={booking.amount} canPay={booking.status === "pending_payment"} canCancel={canCancel} />
      )}
      <Link href={isCustomer ? "/bookings" : "/dashboard"} className="block text-center text-sm font-medium text-brand-600">
        {isCustomer ? "All my bookings" : "Back to dashboard"}
      </Link>
    </div>
  );
}
