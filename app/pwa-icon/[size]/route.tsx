import { appIcon } from "@/lib/appIcon";

const SIZES = new Set([192, 512]);

/** Android home-screen icons referenced by app/manifest.ts. Full-bleed so "maskable" cropping is safe. */
export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  return appIcon(size, { rounded: false });
}
