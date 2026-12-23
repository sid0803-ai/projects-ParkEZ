import { Schema, model, models, type Model, type Types } from "mongoose";
import type { Availability, VehicleType } from "@/lib/types";

export interface IParking {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  title: string;
  description: string;
  address: string;
  /** GeoJSON point: coordinates are [lng, lat]. */
  location: { type: "Point"; coordinates: [number, number] };
  vehicleTypes: VehicleType[];
  pricePerHour: number; // INR
  pricePerDay: number | null; // INR, optional cap for long stays
  totalSlots: number;
  availability: Availability;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ParkingSchema = new Schema<IParking>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    vehicleTypes: {
      type: [{ type: String, enum: ["car", "bike"] }],
      validate: (v: string[]) => v.length > 0,
    },
    pricePerHour: { type: Number, required: true, min: 1 },
    pricePerDay: { type: Number, default: null, min: 1 },
    totalSlots: { type: Number, default: 1, min: 1, max: 50 },
    availability: {
      is24x7: { type: Boolean, default: true },
      openTime: { type: String, default: "08:00" },
      closeTime: { type: String, default: "20:00" },
      days: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    },
    images: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

ParkingSchema.index({ location: "2dsphere" });

export const Parking: Model<IParking> = models.Parking || model<IParking>("Parking", ParkingSchema);
