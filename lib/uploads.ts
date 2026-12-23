import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "./api";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

// turbopackIgnore: the folder is chosen at runtime, so it must not be traced into the build.
const dir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./uploads");

/**
 * Stores an image on local disk and returns its public URL. Fine for a single-server pilot;
 * swap for S3/Cloudinary before running more than one instance or on serverless hosting.
 */
export async function saveUpload(file: File) {
  const ext = TYPES[file.type];
  if (!ext) throw new ApiError(400, "Only JPG, PNG or WebP images are allowed");
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(400, "Images must be 3 MB or smaller");
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  await mkdir(dir(), { recursive: true });
  await writeFile(path.join(dir(), name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[\w-]+\.(jpg|png|webp)$/.test(name)) return null;
  try {
    const data = await readFile(path.join(dir(), name));
    const ext = name.split(".").pop()!;
    const type = Object.keys(TYPES).find((t) => TYPES[t] === ext)!;
    return { data, type };
  } catch {
    return null;
  }
}
