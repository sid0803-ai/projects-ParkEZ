import { Schema, model, models, type Model, type Types } from "mongoose";
import type { BookingStatus, VehicleType } from "@/lib/types";

export interface IBooking {
  _id: Types.ObjectId;
  code: string; // short human-readable reference, e.g. PZ-7F3K2A
  user: Types.ObjectId;
  parking: Types.ObjectId;
  owner: Types.ObjectId; // denormalised from parking for fast owner queries
  vehicleType: VehicleType;
  vehicleNumber: string;
  startTime: Date;
  endTime: Date;
  amount: number; // INR
  status: BookingStatus;
  cancelReason: string | null;
  payment: {
    provider: "razorpay" | "mock";
    orderId: string | null;
    paymentId: string | null;
    paidAt: Date | null;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    code: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    parking: { type: Schema.Types.ObjectId, ref: "Parking", required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    vehicleType: { type: String, enum: ["car", "bike"], required: true },
    vehicleNumber: { type: String, default: "", trim: true, uppercase: true, maxlength: 15 },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending_payment", "booked", "completed", "cancelled"],
      default: "pending_payment",
    },
    cancelReason: { type: String, default: null },
    payment: {
      type: new Schema(
        {
          provider: { type: String, enum: ["razorpay", "mock"], required: true },
          orderId: { type: String, default: null },
          paymentId: { type: String, default: null },
          paidAt: { type: Date, default: null },
        },
        { _id: false },
      ),
      default: null,
    },
  },
  { timestamps: true },
);

BookingSchema.index({ parking: 1, status: 1, startTime: 1, endTime: 1 });
BookingSchema.index({ user: 1, createdAt: -1 });
BookingSchema.index({ owner: 1, createdAt: -1 });

export const Booking: Model<IBooking> = models.Booking || model<IBooking>("Booking", BookingSchema);
