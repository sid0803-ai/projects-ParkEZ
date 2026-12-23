import { json, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { listOwnerParkings } from "@/lib/services/parkings";

export const GET = route(async () => {
  const owner = await requireApiUser("owner");
  return json({ parkings: await listOwnerParkings(owner.id) });
});
