import { ApiError } from "./api";
import { hhmmToMinutes } from "./time";
import type { Availability, VehicleType } from "./types";

export function normalizePhone(input: unknown) {
  const digits = String(input ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) throw new ApiError(400, "Enter a valid 10-digit mobile number");
  return digits;
}

const VEHICLES: VehicleType[] = ["car", "bike"];
export function isVehicleType(v: unknown): v is VehicleType {
  return VEHICLES.includes(v as VehicleType);
}

function str(v: unknown, field: string, { min = 1, max = 200 } = {}) {
  const s = typeof v === "string" ? v.trim() : "";
  if (s.length < min) throw new ApiError(400, `${field} is required`);
  if (s.length > max) throw new ApiError(400, `${field} is too long (max ${max} characters)`);
  return s;
}

function num(v: unknown, field: string, min: number, max: number) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new ApiError(400, `${field} must be between ${min} and ${max}`);
  return n;
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface ParkingInput {
  title: string;
  description: string;
  address: string;
  lat: number;
  lng: number;
  vehicleTypes: VehicleType[];
  pricePerHour: number;
  pricePerDay: number | null;
  totalSlots: number;
  availability: Availability;
  images: string[];
}

export function parseParkingInput(body: Record<string, unknown>): ParkingInput {
  const vehicleTypes = Array.isArray(body.vehicleTypes) ? [...new Set(body.vehicleTypes.filter(isVehicleType))] : [];
  if (!vehicleTypes.length) throw new ApiError(400, "Choose at least one vehicle type");

  const av = (body.availability ?? {}) as Record<string, unknown>;
  const is24x7 = av.is24x7 !== false;
  const openTime = String(av.openTime ?? "08:00");
  const closeTime = String(av.closeTime ?? "20:00");
  const days = Array.isArray(av.days)
    ? [...new Set(av.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))]
    : [0, 1, 2, 3, 4, 5, 6];
  if (!is24x7) {
    if (!HHMM.test(openTime) || !HHMM.test(closeTime)) throw new ApiError(400, "Opening hours must be in HH:mm format");
    if (hhmmToMinutes(closeTime) <= hhmmToMinutes(openTime)) throw new ApiError(400, "Closing time must be after opening time");
    if (!days.length) throw new ApiError(400, "Choose at least one open day");
  }

  const images = Array.isArray(body.images)
    ? body.images.filter((u): u is string => typeof u === "string" && /^(https:\/\/|\/api\/uploads\/)/.test(u)).slice(0, 6)
    : [];

  const pricePerDay = body.pricePerDay === null || body.pricePerDay === "" || body.pricePerDay === undefined
    ? null
    : num(body.pricePerDay, "Price per day", 1, 100000);

  return {
    title: str(body.title, "Title", { max: 80 }),
    description: typeof body.description === "string" ? body.description.trim().slice(0, 500) : "",
    address: str(body.address, "Address", { max: 200 }),
    lat: num(body.lat, "Latitude", -90, 90),
    lng: num(body.lng, "Longitude", -180, 180),
    vehicleTypes,
    pricePerHour: num(body.pricePerHour, "Price per hour", 1, 10000),
    pricePerDay,
    totalSlots: Math.round(num(body.totalSlots ?? 1, "Number of slots", 1, 50)),
    availability: { is24x7, openTime, closeTime, days },
    images,
  };
}
