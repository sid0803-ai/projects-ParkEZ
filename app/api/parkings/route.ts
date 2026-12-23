import { json, readJson, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { DEFAULT_CENTER } from "@/lib/config";
import { createParking, searchParkings } from "@/lib/services/parkings";
import { isVehicleType, parseParkingInput } from "@/lib/validators";

/** GET ?lat&lng&radiusKm&vehicleType=car|bike&maxPrice → { parkings } (public) */
export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const num = (k: string) => (sp.get(k) && Number.isFinite(Number(sp.get(k))) ? Number(sp.get(k)) : undefined);
  const vt = sp.get("vehicleType");
  const parkings = await searchParkings({
    lat: num("lat") ?? DEFAULT_CENTER.lat,
    lng: num("lng") ?? DEFAULT_CENTER.lng,
    radiusKm: num("radiusKm"),
    maxPrice: num("maxPrice"),
    vehicleType: isVehicleType(vt) ? vt : undefined,
  });
  return json({ parkings });
});

/** POST ParkingInput → { parking } (owners only) */
export const POST = route(async (req) => {
  const owner = await requireApiUser("owner");
  const input = parseParkingInput(await readJson(req));
  const parking = await createParking(owner.id, input);
  return json({ parking }, 201);
});
