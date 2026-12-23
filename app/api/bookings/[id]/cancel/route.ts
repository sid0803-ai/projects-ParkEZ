import { json, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { cancelBooking } from "@/lib/services/bookings";

export const POST = route(async (_req, { params }: { params: Promise<{ id: string }> }) => {
  const user = await requireApiUser();
  await cancelBooking((await params).id, user.id);
  return json({ ok: true });
});
