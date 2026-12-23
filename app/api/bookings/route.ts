import { ApiError, json, readJson, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { createBooking, listOwnerBookings, listUserBookings } from "@/lib/services/bookings";
import { isVehicleType } from "@/lib/validators";

/** GET ?as=owner → { bookings }. Customers get their own bookings; owners can ask for bookings on their spots. */
export const GET = route(async (req) => {
  const user = await requireApiUser();
  const asOwner = new URL(req.url).searchParams.get("as") === "owner";
  if (asOwner && user.role !== "owner") throw new ApiError(403, "Only owners can do this");
  return json({ bookings: asOwner ? await listOwnerBookings(user.id) : await listUserBookings(user.id) });
});

/** POST { parkingId, startTime (ISO), durationHours, vehicleType, vehicleNumber? } → { booking } (status pending_payment) */
export const POST = route(async (req) => {
  const user = await requireApiUser();
  const body = await readJson<Record<string, unknown>>(req);
  if (!isVehicleType(body.vehicleType)) throw new ApiError(400, "Choose car or bike");
  const booking = await createBooking(user.id, {
    parkingId: String(body.parkingId ?? ""),
    startTime: String(body.startTime ?? ""),
    durationHours: Number(body.durationHours),
    vehicleType: body.vehicleType,
    vehicleNumber: typeof body.vehicleNumber === "string" ? body.vehicleNumber : "",
  });
  return json({ booking }, 201);
});
