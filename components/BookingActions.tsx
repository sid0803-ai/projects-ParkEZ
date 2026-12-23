"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client";
import PayButton from "./PayButton";

export default function BookingActions({ bookingId, amount, canPay, canCancel }: { bookingId: string; amount: number; canPay: boolean; canCancel: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    if (!confirm("Cancel this booking?")) return;
    setBusy(true);
    const res = await postJson(`/api/bookings/${bookingId}/cancel`);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.refresh();
  }

  if (!canPay && !canCancel) return null;
  return (
    <div className="space-y-2">
      {canPay && <PayButton bookingId={bookingId} amount={amount} onPaid={() => router.replace(`/bookings/${bookingId}?confirmed=1`)} />}
      {canCancel && (
        <button className="btn btn-danger w-full" onClick={cancel} disabled={busy}>
          {busy ? "Cancelling…" : "Cancel booking"}
        </button>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
