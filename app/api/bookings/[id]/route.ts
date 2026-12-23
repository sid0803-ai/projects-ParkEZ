import { ApiError, json, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { getBookingForViewer } from "@/lib/services/bookings";

export const GET = route(async (_req, { params }: { params: Promise<{ id: string }> }) => {
  const user = await requireApiUser();
  const booking = await getBookingForViewer((await params).id, user.id);
  if (!booking) throw new ApiError(404, "Booking not found");
  return json({ booking });
});
