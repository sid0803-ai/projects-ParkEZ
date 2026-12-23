import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { ApiError } from "./api";
import { sendSms } from "./sms";
import { Otp } from "@/models";

const TTL_MS = 5 * 60 * 1000;
const RESEND_AFTER_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;
export const MOCK_OTP = "123456";

export const isMockOtp = () => process.env.OTP_MODE !== "sms";

const hash = (phone: string, code: string) => createHash("sha256").update(`${phone}:${code}`).digest();

/** Creates a fresh OTP for the phone. In mock mode the code is returned so the UI can show it. */
export async function issueOtp(phone: string) {
  const recent = await Otp.findOne({ phone, createdAt: { $gt: new Date(Date.now() - RESEND_AFTER_MS) } }).lean();
  if (recent) throw new ApiError(429, "Please wait 30 seconds before requesting another OTP");

  const code = isMockOtp() ? MOCK_OTP : String(randomInt(100000, 1000000));
  await Otp.deleteMany({ phone });
  await Otp.create({ phone, codeHash: hash(phone, code).toString("hex"), expiresAt: new Date(Date.now() + TTL_MS) });
  if (!isMockOtp()) await sendSms(phone, `${code} is your ParkEZ login code. It expires in 5 minutes.`);
  return { devCode: isMockOtp() ? code : undefined };
}

/** Throws unless the code matches the latest unexpired OTP; consumes it on success. */
export async function verifyOtp(phone: string, code: string) {
  const otp = await Otp.findOne({ phone, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
  if (!otp) throw new ApiError(400, "OTP expired. Please request a new one.");
  if (otp.attempts >= MAX_ATTEMPTS) {
    await otp.deleteOne();
    throw new ApiError(429, "Too many wrong attempts. Please request a new OTP.");
  }
  const ok = /^\d{6}$/.test(code) && timingSafeEqual(hash(phone, code), Buffer.from(otp.codeHash, "hex"));
  if (!ok) {
    otp.attempts += 1;
    await otp.save();
    throw new ApiError(400, "Incorrect OTP");
  }
  await otp.deleteOne();
}
