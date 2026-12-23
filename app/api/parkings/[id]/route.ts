import { ApiError, json, readJson, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { getParking, occupiedSlotsNow, setParkingActive } from "@/lib/services/parkings";

type Ctx = { params: Promise<{ id: string }> };

/** GET → { parking, freeSlotsNow } (public) */
export const GET = route(async (_req, { params }: Ctx) => {
  const { id } = await params;
  const parking = await getParking(id);
  if (!parking) throw new ApiError(404, "Parking not found");
  const freeSlotsNow = Math.max(0, parking.totalSlots - (await occupiedSlotsNow(id)));
  return json({ parking, freeSlotsNow });
});

/** PATCH { isActive } → { parking } (listing owner only) */
export const PATCH = route(async (req, { params }: Ctx) => {
  const owner = await requireApiUser("owner");
  const { id } = await params;
  const body = await readJson<{ isActive?: unknown }>(req);
  if (typeof body.isActive !== "boolean") throw new ApiError(400, "isActive must be true or false");
  return json({ parking: await setParkingActive(owner.id, id, body.isActive) });
});
