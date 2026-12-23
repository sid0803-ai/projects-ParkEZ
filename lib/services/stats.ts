import { Types } from "mongoose";
import { connectDB } from "../db";
import { startOfMonthLocal } from "../time";
import type { OwnerStats } from "../types";
import { sweepBookingStatuses } from "./bookings";
import { Booking, Parking } from "@/models";

/** Earnings count paid bookings (booked + completed), gross, before any platform fee. */
export async function getOwnerStats(ownerId: string): Promise<OwnerStats> {
  await connectDB();
  await sweepBookingStatuses();
  const owner = new Types.ObjectId(ownerId);
  const monthStart = startOfMonthLocal();

  const [agg] = await Booking.aggregate<{ total: number; month: number; count: number }>([
    { $match: { owner, status: { $in: ["booked", "completed"] } } },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
        month: { $sum: { $cond: [{ $gte: ["$startTime", monthStart] }, "$amount", 0] } },
        count: { $sum: 1 },
      },
    },
  ]);
  const [upcomingBookings, activeListings] = await Promise.all([
    Booking.countDocuments({ owner, status: "booked", endTime: { $gt: new Date() } }),
    Parking.countDocuments({ owner, isActive: true }),
  ]);
  return {
    totalEarnings: agg?.total ?? 0,
    monthEarnings: agg?.month ?? 0,
    totalBookings: agg?.count ?? 0,
    upcomingBookings,
    activeListings,
  };
}
