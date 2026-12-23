import type { Metadata } from "next";
import AddParkingForm from "@/components/AddParkingForm";
import { requireUser } from "@/lib/auth";
import { DEFAULT_CENTER } from "@/lib/config";

export const metadata: Metadata = { title: "Add parking spot" };

export default async function NewListingPage() {
  await requireUser("/dashboard/listings/new", "owner");
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">List your parking spot</h1>
      <p className="mt-1 text-sm text-slate-600">Takes about two minutes. You can pause it anytime.</p>
      <AddParkingForm defaultCenter={DEFAULT_CENTER} />
    </div>
  );
}
