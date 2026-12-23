import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { ApiError } from "../api";
import { checkAvailability } from "../availability";
import { MAX_BOOKING_HOURS, PENDING_PAYMENT_TTL_MIN } from "../config";
import { connectDB, isValidId } from "../db";
import { calculateAmount } from "../pricing";
import type { BookingDTO, VehicleType } from "../types";
import { Booking, Parking, type IBooking, type IParking, type IUser } from "@/models";

const pendingCutoff = () => new Date(Date.now() - PENDING_PAYMENT_TTL_MIN * 60 * 1000);

/**
 * Lazily moves bookings along: paid bookings whose time is over become "completed",
 * unpaid ones older than the payment window are cancelled. Cheap enough to run before reads.
 */
export async function sweepBookingStatuses() {
  const now = new Date();
  await Promise.all([
    Booking.updateMany({ status: "booked", endTime: { $lte: now } }, { status: "completed" }),
    Booking.updateMany(
      { status: "pending_payment", createdAt: { $lt: pendingCutoff() } },
      { status: "cancelled", cancelReason: "payment_timeout" },
    ),
  ]);
}

/** Bookings that hold a slot during [start, end): paid ones plus unpaid ones still in their payment window. */
async function countOverlapping(parkingId: Types.ObjectId | string, start: Date, end: Date, excludeId?: Types.ObjectId) {
  return Booking.countDocuments({
    parking: parkingId,
    startTime: { $lt: end },
    endTime: { $gt: start },
    ...(excludeId && { _id: { $ne: excludeId } }),
    $or: [{ status: "booked" }, { status: "pending_payment", createdAt: { $gte: pendingCutoff() } }],
  });
}

function newCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alike characters
  return "PZ-" + Array.from(randomBytes(6), (b) => alphabet[b % alphabet.length]).join("");
}

export interface CreateBookingInput {
  parkingId: string;
  startTime: string;
  durationHours: number;
  vehicleType: VehicleType;
  vehicleNumber?: string;
}

export async function createBooking(userId: string, input: CreateBookingInput) {
  if (!isValidId(input.parkingId)) throw new ApiError(404, "Parking not found");
  await connectDB();
  const parking = await Parking.findById(input.parkingId).lean();
  if (!parking || !parking.isActive) throw new ApiError(404, "This parking spot is not available");
  if (String(parking.owner) === userId) throw new ApiError(400, "You cannot book your own parking spot");
  if (!parking.vehicleTypes.includes(input.vehicleType)) {
    throw new ApiError(400, `This spot does not accept ${input.vehicleType}s`);
  }

  const start = new Date(input.startTime);
  const hours = Number(input.durationHours);
  if (Number.isNaN(start.getTime())) throw new ApiError(400, "Choose a valid start time");
  if (start.getTime() < Date.now() - 5 * 60 * 1000) throw new ApiError(400, "Start time is in the past");
  if (!Number.isInteger(hours) || hours < 1 || hours > MAX_BOOKING_HOURS) {
    throw new ApiError(400, `Duration must be between 1 and ${MAX_BOOKING_HOURS} hours`);
  }
  const end = new Date(start.getTime() + hours * 3600 * 1000);

  const closed = checkAvailability(parking.availability, start, end);
  if (closed) throw new ApiError(400, closed);

  await sweepBookingStatuses();
  if ((await countOverlapping(parking._id, start, end)) >= parking.totalSlots) {
    throw new ApiError(409, "All slots are taken for this time. Try another time.");
  }

  const booking = await Booking.create({
    code: newCode(),
    user: new Types.ObjectId(userId),
    parking: parking._id,
    owner: parking.owner,
    vehicleType: input.vehicleType,
    vehicleNumber: (input.vehicleNumber ?? "").replace(/\s+/g, "").slice(0, 15),
    startTime: start,
    endTime: end,
    amount: calculateAmount(hours, parking.pricePerHour, parking.pricePerDay),
    status: "pending_payment",
  });
  return { id: String(booking._id), code: booking.code, amount: booking.amount };
}

type Populated = Omit<IBooking, "parking" | "user" | "owner"> & {
  parking: Pick<IParking, "_id" | "title" | "address" | "location" | "images">;
  user: Pick<IUser, "_id" | "name" | "phone">;
  owner: Pick<IUser, "_id" | "name" | "phone">;
};

function toBookingDTO(b: Populated, viewerId: string): BookingDTO {
  const isOwner = String(b.owner._id) === viewerId;
  const paid = b.status === "booked" || b.status === "completed";
  const [lng, lat] = b.parking.location.coordinates;
  return {
    id: String(b._id),
    code: b.code,
    status: b.status,
    cancelReason: b.cancelReason ?? null,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    amount: b.amount,
    vehicleType: b.vehicleType,
    vehicleNumber: b.vehicleNumber,
    createdAt: b.createdAt.toISOString(),
    parking: {
      id: String(b.parking._id),
      title: b.parking.title,
      address: b.parking.address,
      lat,
      lng,
      image: b.parking.images[0] ?? null,
    },
    ...(isOwner && { customer: { name: b.user.name, phone: b.user.phone } }),
    ...(!isOwner && paid && { ownerContact: { name: b.owner.name, phone: b.owner.phone } }),
    payment: b.payment
      ? {
          provider: b.payment.provider,
          paymentId: b.payment.paymentId,
          paidAt: b.payment.paidAt ? b.payment.paidAt.toISOString() : null,
        }
      : null,
  };
}

const POPULATE = [
  { path: "parking", select: "title address location images" },
  { path: "user", select: "name phone" },
  { path: "owner", select: "name phone" },
];

export async function listUserBookings(userId: string) {
  await connectDB();
  await sweepBookingStatuses();
  const rows = (await Booking.find({ user: userId }).sort({ startTime: -1 }).limit(100).populate(POPULATE).lean()) as unknown as Populated[];
  return rows.map((b) => toBookingDTO(b, userId));
}

export async function listOwnerBookings(ownerId: string, limit = 50) {
  await connectDB();
  await sweepBookingStatuses();
  const rows = (await Booking.find({ owner: ownerId, status: { $ne: "pending_payment" } })
    .sort({ startTime: -1 })
    .limit(limit)
    .populate(POPULATE)
    .lean()) as unknown as Populated[];
  return rows.map((b) => toBookingDTO(b, ownerId));
}

/** A booking visible to its customer or to the parking owner; null otherwise. */
export async function getBookingForViewer(id: string, viewerId: string) {
  if (!isValidId(id)) return null;
  await connectDB();
  await sweepBookingStatuses();
  const b = (await Booking.findOne({ _id: id, $or: [{ user: viewerId }, { owner: viewerId }] })
    .populate(POPULATE)
    .lean()) as unknown as Populated | null;
  return b ? toBookingDTO(b, viewerId) : null;
}

/** Loads a booking the user owns and can still pay for. */
export async function getPayableBooking(id: string, userId: string) {
  if (!isValidId(id)) throw new ApiError(404, "Booking not found");
  await connectDB();
  await sweepBookingStatuses();
  const b = await Booking.findOne({ _id: id, user: userId });
  if (!b) throw new ApiError(404, "Booking not found");
  if (b.status === "booked" || b.status === "completed") throw new ApiError(400, "This booking is already paid");
  if (b.status !== "pending_payment") {
    throw new ApiError(410, "This booking expired before payment. Please book again.");
  }
  return b;
}

/**
 * Marks a booking paid. Accepts a booking that expired while the customer was paying, as long as
 * the slot is still free; otherwise it stays cancelled with the payment recorded for a manual refund.
 */
export async function confirmPayment(id: string, userId: string, payment: NonNullable<IBooking["payment"]>) {
  if (!isValidId(id)) throw new ApiError(404, "Booking not found");
  await connectDB();
  const b = await Booking.findOne({ _id: id, user: userId });
  if (!b) throw new ApiError(404, "Booking not found");
  if (b.status === "booked" || b.status === "completed") return; // idempotent
  if (b.status === "cancelled" && b.cancelReason !== "payment_timeout") throw new ApiError(400, "This booking was cancelled");

  const parking = await Parking.findById(b.parking, "totalSlots").lean();
  const overlapping = await countOverlapping(b.parking, b.startTime, b.endTime, b._id);
  b.payment = payment;
  if (!parking || overlapping >= parking.totalSlots) {
    b.status = "cancelled";
    b.cancelReason = "slot_taken_refund_due";
    await b.save();
    throw new ApiError(409, "Sorry, the slot was taken while you were paying. Your payment will be refunded.");
  }
  b.status = "booked";
  b.cancelReason = null;
  await b.save();
}

export async function cancelBooking(id: string, userId: string) {
  if (!isValidId(id)) throw new ApiError(404, "Booking not found");
  await connectDB();
  await sweepBookingStatuses();
  const b = await Booking.findOne({ _id: id, user: userId });
  if (!b) throw new ApiError(404, "Booking not found");
  if (b.status === "cancelled") return;
  if (b.status === "completed") throw new ApiError(400, "Completed bookings cannot be cancelled");
  if (b.status === "booked" && b.startTime.getTime() <= Date.now()) {
    throw new ApiError(400, "This booking has already started and cannot be cancelled");
  }
  b.status = "cancelled";
  b.cancelReason = b.payment ? "cancelled_by_user_refund_due" : "cancelled_by_user";
  await b.save();
}
