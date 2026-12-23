import { Types } from "mongoose";
import { ApiError } from "../api";
import { DEFAULT_RADIUS_KM, MAX_RADIUS_KM } from "../config";
import { connectDB, isValidId } from "../db";
import type { ParkingDTO, VehicleType } from "../types";
import type { ParkingInput } from "../validators";
import { Booking, Parking, type IParking, type IUser } from "@/models";

type OwnerFields = Pick<IUser, "_id" | "name" | "isVerified" | "createdAt">;

export function toParkingDTO(p: IParking, extra: { distanceM?: number; owner?: OwnerFields } = {}): ParkingDTO {
  const [lng, lat] = p.location.coordinates;
  return {
    id: String(p._id),
    title: p.title,
    description: p.description,
    address: p.address,
    lat,
    lng,
    vehicleTypes: p.vehicleTypes,
    pricePerHour: p.pricePerHour,
    pricePerDay: p.pricePerDay ?? null,
    totalSlots: p.totalSlots,
    availability: {
      is24x7: p.availability.is24x7,
      openTime: p.availability.openTime,
      closeTime: p.availability.closeTime,
      days: [...p.availability.days],
    },
    images: [...p.images],
    isActive: p.isActive,
    ...(extra.distanceM !== undefined && { distanceKm: Math.round(extra.distanceM / 100) / 10 }),
    ...(extra.owner && {
      owner: {
        id: String(extra.owner._id),
        name: extra.owner.name,
        isVerified: extra.owner.isVerified,
        memberSince: extra.owner.createdAt.toISOString(),
      },
    }),
  };
}

export interface SearchQuery {
  lat: number;
  lng: number;
  radiusKm?: number;
  vehicleType?: VehicleType;
  maxPrice?: number;
}

/** Active listings within the radius, nearest first. */
export async function searchParkings(q: SearchQuery): Promise<ParkingDTO[]> {
  await connectDB();
  const filter: Record<string, unknown> = { isActive: true };
  if (q.vehicleType) filter.vehicleTypes = q.vehicleType;
  if (q.maxPrice) filter.pricePerHour = { $lte: q.maxPrice };
  const radiusKm = Math.min(q.radiusKm || DEFAULT_RADIUS_KM, MAX_RADIUS_KM);

  const docs = await Parking.aggregate<IParking & { distanceM: number }>([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [q.lng, q.lat] },
        distanceField: "distanceM",
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: filter,
      },
    },
    { $limit: 50 },
  ]);
  return docs.map((d) => toParkingDTO(d, { distanceM: d.distanceM }));
}

export async function getParking(id: string): Promise<ParkingDTO | null> {
  if (!isValidId(id)) return null;
  await connectDB();
  const p = await Parking.findById(id).populate<{ owner: OwnerFields }>("owner", "name isVerified createdAt").lean();
  if (!p) return null;
  return toParkingDTO({ ...p, owner: p.owner._id } as IParking, { owner: p.owner });
}

export async function listOwnerParkings(ownerId: string) {
  await connectDB();
  const docs = await Parking.find({ owner: ownerId }).sort({ createdAt: -1 }).lean();
  return docs.map((d) => toParkingDTO(d));
}

export async function createParking(ownerId: string, input: ParkingInput) {
  await connectDB();
  const { lat, lng, ...rest } = input;
  const doc = await Parking.create({
    ...rest,
    owner: new Types.ObjectId(ownerId),
    location: { type: "Point", coordinates: [lng, lat] },
  });
  return toParkingDTO(doc.toObject());
}

export async function setParkingActive(ownerId: string, id: string, isActive: boolean) {
  if (!isValidId(id)) throw new ApiError(404, "Listing not found");
  await connectDB();
  const doc = await Parking.findOneAndUpdate({ _id: id, owner: ownerId }, { isActive }, { returnDocument: "after" }).lean();
  if (!doc) throw new ApiError(404, "Listing not found");
  return toParkingDTO(doc);
}

/** Slots occupied right now by paid bookings. */
export async function occupiedSlotsNow(parkingId: string) {
  await connectDB();
  const now = new Date();
  return Booking.countDocuments({ parking: parkingId, status: "booked", startTime: { $lte: now }, endTime: { $gt: now } });
}
