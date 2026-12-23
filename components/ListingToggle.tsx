"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client";

/** Lets an owner pause or resume bookings for a listing. */
export default function ListingToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [active, setActive] = useState(isActive);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const res = await postJson(`/api/parkings/${id}`, { isActive: !active }, "PATCH");
    setBusy(false);
    if (res.ok) {
      setActive(!active);
      router.refresh();
    } else alert(res.error);
  }

  return (
    <button onClick={toggle} disabled={busy} role="switch" aria-checked={active}
      className="flex items-center gap-2 text-xs font-medium text-slate-600">
      {active ? "Live" : "Paused"}
      <span className={`relative h-5 w-9 rounded-full transition ${active ? "bg-emerald-500" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${active ? "left-4.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}
