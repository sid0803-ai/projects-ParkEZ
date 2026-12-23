import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import BookingFlow from "@/components/BookingFlow";
import { BackIcon } from "@/components/Icons";
import { requireUser } from "@/lib/auth";
import { getParking } from "@/lib/services/parkings";
import { toLocalInputValue } from "@/lib/time";

export const metadata: Metadata = { title: "Book parking" };

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/book/${id}`);
  const parking = await getParking(id);
  if (!parking) notFound();
  if (!parking.isActive || parking.owner?.id === user.id) redirect(`/parking/${id}`);

  const quarter = 15 * 60 * 1000;
  const nextSlot = new Date(Math.ceil(Date.now() / quarter) * quarter);

  return (
    <div className="mx-auto max-w-lg">
      <Link href={`/parking/${id}`} className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand-600 active:bg-brand-50">
        <BackIcon className="size-4" /> Spot details
      </Link>
      <BookingFlow parking={parking} defaultStart={toLocalInputValue(nextSlot)} />
    </div>
  );
}
