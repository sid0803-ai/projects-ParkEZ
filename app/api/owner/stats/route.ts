import { json, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { getOwnerStats } from "@/lib/services/stats";

export const GET = route(async () => {
  const owner = await requireApiUser("owner");
  return json({ stats: await getOwnerStats(owner.id) });
});
