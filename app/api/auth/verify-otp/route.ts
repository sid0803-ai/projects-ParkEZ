import { ApiError, json, readJson, route } from "@/lib/api";
import { createSession, toUserDTO } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { verifyOtp } from "@/lib/otp";
import type { Role } from "@/lib/types";
import { normalizePhone } from "@/lib/validators";
import { User } from "@/models";

/** POST { phone, otp, name?, role? } → { user }. name and role are required for new users. */
export const POST = route(async (req) => {
  const body = await readJson<{ phone?: string; otp?: string; name?: string; role?: string }>(req);
  const phone = normalizePhone(body.phone);
  await connectDB();

  let user = await User.findOne({ phone });
  const name = (body.name ?? "").trim();
  if (!user) {
    if (name.length < 2) throw new ApiError(400, "Please enter your name");
    if (body.role !== "user" && body.role !== "owner") throw new ApiError(400, "Choose how you will use ParkEZ");
  }

  await verifyOtp(phone, String(body.otp ?? ""));

  if (!user) {
    user = await User.create({ phone, name: name.slice(0, 60), role: body.role as Role, isVerified: true });
  } else if (!user.isVerified) {
    user.isVerified = true;
    await user.save();
  }
  await createSession(String(user._id));
  return json({ user: toUserDTO(user) });
});
