import { json, readJson, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { createRazorpayOrder, razorpayEnabled, razorpayKeyId } from "@/lib/razorpay";
import { getPayableBooking } from "@/lib/services/bookings";

/**
 * POST { bookingId } → payment instructions for the client.
 * With Razorpay keys: creates (or reuses) a Razorpay order. Without: returns a simulated order.
 */
export const POST = route(async (req) => {
  const user = await requireApiUser();
  const { bookingId } = await readJson<{ bookingId?: string }>(req);
  const booking = await getPayableBooking(String(bookingId ?? ""), user.id);

  if (!razorpayEnabled()) {
    return json({ mode: "mock", amount: booking.amount, bookingId: String(booking._id) });
  }

  let orderId = booking.payment?.orderId;
  if (!orderId) {
    const order = await createRazorpayOrder(booking.amount, booking.code);
    orderId = order.id;
    booking.payment = { provider: "razorpay", orderId, paymentId: null, paidAt: null };
    await booking.save();
  }
  return json({
    mode: "razorpay",
    keyId: razorpayKeyId(),
    orderId,
    amount: booking.amount * 100, // paise
    currency: "INR",
    bookingId: String(booking._id),
    code: booking.code,
    prefill: { name: user.name, contact: `+91${user.phone}` },
  });
});
