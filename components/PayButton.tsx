"use client";

import { useState } from "react";
import { postJson } from "@/lib/client";
import { formatINR } from "@/lib/format";

type Order =
  | { mode: "mock"; amount: number; bookingId: string }
  | {
      mode: "razorpay";
      keyId: string;
      orderId: string;
      amount: number;
      currency: string;
      bookingId: string;
      code: string;
      prefill: { name: string; contact: string };
    };

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open(): void; on(ev: string, cb: (r: unknown) => void): void };

function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Razorpay unavailable")));
    s.onerror = () => reject(new Error("Could not load the payment page. Check your connection."));
    document.body.appendChild(s);
  });
}

/** Creates a payment order, runs Razorpay Checkout (or the simulated flow) and verifies it on the server. */
export default function PayButton({ bookingId, amount, onPaid }: { bookingId: string; amount: number; onPaid: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mockMode, setMockMode] = useState<boolean | null>(null);

  async function verify(payload: Record<string, string>) {
    const res = await postJson("/api/payments/verify", { bookingId, ...payload });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onPaid();
  }

  async function pay() {
    setBusy(true);
    setError(null);
    const res = await postJson<Order>("/api/payments/order", { bookingId });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    const order = res.data;
    if (order.mode === "mock") {
      setMockMode(true);
      return verify({});
    }
    try {
      const Razorpay = await loadCheckout();
      const rzp = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "ParkEZ",
        description: `Parking booking ${order.code}`,
        prefill: order.prefill,
        theme: { color: "#1a62e0" },
        handler: (r: RazorpayResponse) => verify({ ...r }),
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", () => {
        setBusy(false);
        setError("Payment failed. No money was taken; please try again.");
      });
      rzp.open();
    } catch (e) {
      setBusy(false);
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-2">
      <button className="btn btn-primary btn-lg w-full" onClick={pay} disabled={busy}>
        {busy ? "Processing payment…" : `Pay ${formatINR(amount)}`}
      </button>
      {mockMode && <p className="text-center text-xs text-amber-700">Test mode: payment is simulated, no money is charged.</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </div>
  );
}
