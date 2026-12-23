import { ApiError, json, readJson, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { connectDB, isValidId } from "@/lib/db";
import { razorpayEnabled, verifyRazorpaySignature } from "@/lib/razorpay";
import { confirmPayment } from "@/lib/services/bookings";
import { Booking } from "@/models";

/**
 * POST { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } → { ok }
 * In mock mode (no Razorpay keys) POST { bookingId } is enough.
 */
export const POST = route(async (req) => {
  const user = await requireApiUser();
  const body = await readJson<Record<string, string | undefined>>(req);
  const bookingId = String(body.bookingId ?? "");
  if (!isValidId(bookingId)) throw new ApiError(404, "Booking not found");

  if (!razorpayEnabled()) {
    await confirmPayment(bookingId, user.id, {
      provider: "mock",
      orderId: null,
      paymentId: `mock_${Date.now()}`,
      paidAt: new Date(),
    });
    return json({ ok: true });
  }

  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
  if (!orderId || !paymentId || !signature) throw new ApiError(400, "Missing payment details");

  await connectDB();
  const booking = await Booking.findOne({ _id: bookingId, user: user.id }, "payment").lean();
  if (!booking || booking.payment?.orderId !== orderId) throw new ApiError(400, "Payment does not match this booking");
  if (!verifyRazorpaySignature(orderId, paymentId, signature)) throw new ApiError(400, "Payment verification failed");

  await confirmPayment(bookingId, user.id, { provider: "razorpay", orderId, paymentId, paidAt: new Date() });
  return json({ ok: true });
});
