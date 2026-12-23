import { json, readJson, route } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { issueOtp } from "@/lib/otp";
import { normalizePhone } from "@/lib/validators";
import { User } from "@/models";

/** POST { phone } → { isNewUser, devOtp? } */
export const POST = route(async (req) => {
  const body = await readJson<{ phone?: string }>(req);
  const phone = normalizePhone(body.phone);
  await connectDB();
  const { devCode } = await issueOtp(phone);
  const isNewUser = !(await User.exists({ phone }));
  return json({ isNewUser, ...(devCode && { devOtp: devCode }) });
});
