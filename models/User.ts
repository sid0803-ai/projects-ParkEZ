import { Schema, model, models, type Model, type Types } from "mongoose";
import type { Role } from "@/lib/types";

export interface IUser {
  _id: Types.ObjectId;
  phone: string; // 10-digit Indian mobile number
  name: string;
  role: Role;
  /** Mock trust badge: true once the phone number has been verified by OTP. */
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    phone: { type: String, required: true, unique: true, match: /^[6-9]\d{9}$/ },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    role: { type: String, enum: ["user", "owner"], default: "user" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const User: Model<IUser> = models.User || model<IUser>("User", UserSchema);
