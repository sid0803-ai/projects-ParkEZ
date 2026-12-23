import { ApiError, json, route } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";

/** POST multipart/form-data with field "file" → { url } (owners only) */
export const POST = route(async (req) => {
  await requireApiUser("owner");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "No image received");
  return json({ url: await saveUpload(file) }, 201);
});
