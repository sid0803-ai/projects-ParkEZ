"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { checkAvailability, describeAvailability } from "@/lib/availability";
import { postJson } from "@/lib/client";
import { formatINR, formatRange } from "@/lib/format";
import { calculateAmount } from "@/lib/pricing";
import { fromLocalInputValue } from "@/lib/time";
import type { ParkingDTO, VehicleType } from "@/lib/types";
import MobileActionBar from "./MobileActionBar";
import ParkingImage from "./ParkingImage";
import PayButton from "./PayButton";
import StepIndicator from "./StepIndicator";

const DURATIONS = [1, 2, 3, 4, 6, 8, 12, 24, 48, 72];
const durationLabel = (h: number) => (h < 24 ? `${h} hour${h > 1 ? "s" : ""}` : `${h / 24} day${h > 24 ? "s" : ""}`);
const durationChip = (h: number) => (h < 24 ? `${h}h` : `${h / 24}d`);

export default function BookingFlow({ parking, defaultStart }: { parking: ParkingDTO; defaultStart: string }) {
  const router = useRouter();
  const [start, setStart] = useState(defaultStart);
  const [hours, setHours] = useState(2);
  const [vehicleType, setVehicleType] = useState<VehicleType>(parking.vehicleTypes[0]);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [booking, setBooking] = useState<{ id: string; code: string; amount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const startDate = useMemo(() => fromLocalInputValue(start), [start]);
  const endDate = useMemo(() => new Date(startDate.getTime() + hours * 3600 * 1000), [startDate, hours]);
  const validStart = !Number.isNaN(startDate.getTime());
  const amount = calculateAmount(hours, parking.pricePerHour, parking.pricePerDay);
  const closedReason = validStart ? checkAvailability(parking.availability, startDate, endDate) : "Choose a start time";

  async function createBooking(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await postJson<{ booking: { id: string; code: string; amount: number } }>("/api/bookings", {
      parkingId: parking.id,
      startTime: startDate.toISOString(),
      durationHours: hours,
      vehicleType,
      vehicleNumber,
    });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setBooking(res.data.booking);
  }

  const summary = (
    <div className="card flex gap-3 p-3">
      <ParkingImage src={parking.images[0]} alt={parking.title} className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0">
        <p className="truncate font-semibold">{parking.title}</p>
        <p className="truncate text-sm text-slate-500">{parking.address}</p>
        <p className="text-xs text-slate-500">{describeAvailability(parking.availability)}</p>
      </div>
    </div>
  );

  // ---- Step 2: review & pay ----
  if (booking) {
    return (
      <div className="space-y-5">
        <StepIndicator current={2} />
        <h1 className="text-xl font-bold sm:text-2xl">Review & pay</h1>
        {summary}
        <dl className="card divide-y divide-slate-100 text-sm">
          {[
            ["When", formatRange(startDate.toISOString(), endDate.toISOString())],
            ["Duration", durationLabel(hours)],
            ["Vehicle", `${vehicleType === "car" ? "Car" : "Bike"}${vehicleNumber ? ` · ${vehicleNumber.toUpperCase()}` : ""}`],
            ["Booking ref", booking.code],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 p-3">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
          <div className="flex justify-between p-3 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-bold">{formatINR(booking.amount)}</dd>
          </div>
        </dl>
        <p className="text-xs text-slate-500">Your slot is held for 15 minutes while you pay.</p>
        <button className="btn btn-secondary w-full" onClick={() => setBooking(null)}>Change time</button>
        <MobileActionBar>
          <PayButton bookingId={booking.id} amount={booking.amount} onPaid={() => router.push(`/bookings/${booking.id}?confirmed=1`)} />
        </MobileActionBar>
      </div>
    );
  }

  // ---- Step 1: choose time ----
  return (
    <form onSubmit={createBooking} className="space-y-5">
      <StepIndicator current={1} />
      <h1 className="text-xl font-bold sm:text-2xl">When do you need parking?</h1>
      {summary}

      <div>
        <label htmlFor="start" className="label">Arrive at</label>
        <input id="start" type="datetime-local" className="input" value={start} min={defaultStart} step={900}
          onChange={(e) => setStart(e.target.value)} required />
      </div>

      <fieldset>
        <legend className="label">How long?</legend>
        <div className="grid grid-cols-5 gap-2">
          {DURATIONS.map((h) => (
            <button type="button" key={h} onClick={() => setHours(h)} aria-pressed={hours === h} aria-label={durationLabel(h)}
              className={`chip px-0 ${hours === h ? "chip-active" : ""}`}>
              {durationChip(h)}
            </button>
          ))}
        </div>
        {validStart && <p className="mt-2 text-sm text-slate-600">{formatRange(startDate.toISOString(), endDate.toISOString())}</p>}
      </fieldset>

      {parking.vehicleTypes.length > 1 && (
        <fieldset>
          <legend className="label">Vehicle</legend>
          <div className="grid grid-cols-2 gap-2">
            {parking.vehicleTypes.map((t) => (
              <label key={t} className={`cursor-pointer rounded-xl border p-3 text-center font-medium capitalize ${vehicleType === t ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-300 bg-white"}`}>
                <input type="radio" className="sr-only" checked={vehicleType === t} onChange={() => setVehicleType(t)} />
                {t === "car" ? "🚗" : "🏍️"} {t}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="vno" className="label">Vehicle number <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="vno" className="input uppercase" placeholder="KA01AB1234" maxLength={15}
          value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} />
      </div>

      {closedReason && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{closedReason}</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <MobileActionBar>
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xl font-bold leading-tight sm:text-2xl">{formatINR(amount)}</p>
            <p className="truncate text-xs text-slate-500">
              {durationLabel(hours)} · {formatINR(parking.pricePerHour)}/hr{parking.pricePerDay ? ` · max ${formatINR(parking.pricePerDay)}/day` : ""}
            </p>
          </div>
          <button className="btn btn-primary btn-lg flex-1" disabled={busy || Boolean(closedReason)}>
            {busy ? "Checking…" : "Continue"}
          </button>
        </div>
      </MobileActionBar>
    </form>
  );
}
