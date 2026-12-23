import type { Metadata } from "next";
import Link from "next/link";
import AddParkingForm from "@/components/AddParkingForm";
import { BackIcon } from "@/components/Icons";
import { requireUser } from "@/lib/auth";
import { DEFAULT_CENTER } from "@/lib/config";

export const metadata: Metadata = { title: "Add parking spot" };

export default async function NewListingPage() {
  await requireUser("/dashboard/listings/new", "owner");
  return (
    <div className="mx-auto max-w-xl">
      <Link href="/dashboard" className="-ml-2 mb-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand-600 active:bg-brand-50">
        <BackIcon className="size-4" /> Dashboard
      </Link>
      <h1 className="text-xl font-bold sm:text-2xl">List your parking spot</h1>
      <p className="mt-1 text-sm text-slate-600">Takes about two minutes. You can pause it anytime.</p>
      <AddParkingForm defaultCenter={DEFAULT_CENTER} />
    </div>
  );
}
