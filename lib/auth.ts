import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "./api";
import { connectDB, isValidId } from "./db";
import type { Role, UserDTO } from "./types";
import { User, type IUser } from "@/models";

const COOKIE = "parkez_session";
const MAX_AGE_S = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set in production");
    return new TextEncoder().encode("parkez-dev-secret-do-not-use-in-production");
  }
  return new TextEncoder().encode(s);
}

export function toUserDTO(u: Pick<IUser, "_id" | "name" | "phone" | "role" | "isVerified">): UserDTO {
  return { id: String(u._id), name: u.name, phone: u.phone, role: u.role, isVerified: u.isVerified };
}

export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_S}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

async function sessionUserId() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.sub && isValidId(payload.sub) ? payload.sub : null;
  } catch {
    return null;
  }
}

/** The logged-in user, always read fresh from the DB so role changes apply immediately. */
export async function getCurrentUser(): Promise<UserDTO | null> {
  const id = await sessionUserId();
  if (!id) return null;
  await connectDB();
  const user = await User.findById(id).lean();
  return user ? toUserDTO(user) : null;
}

/** For pages: redirect to login (and back afterwards) when signed out. */
export async function requireUser(returnTo: string, role?: Role) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  if (role && user.role !== role) redirect(user.role === "owner" ? "/dashboard" : "/search");
  return user;
}

/** For route handlers: throw 401/403 instead of redirecting. */
export async function requireApiUser(role?: Role) {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Please log in to continue");
  if (role && user.role !== role) throw new ApiError(403, `Only ${role}s can do this`);
  return user;
}
