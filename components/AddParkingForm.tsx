"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client";
import { DAY_NAMES } from "@/lib/time";
import type { VehicleType } from "@/lib/types";
import ImageUploader from "./ImageUploader";
import LocationPicker from "./LocationPicker";
import MobileActionBar from "./MobileActionBar";

export default function AddParkingForm({ defaultCenter }: { defaultCenter: { lat: number; lng: number } }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    pricePerHour: "",
    pricePerDay: "",
    totalSlots: "1",
  });
  const [location, setLocation] = useState(defaultCenter);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(["car"]);
  const [is24x7, setIs24x7] = useState(true);
  const [openTime, setOpenTime] = useState("08:00");
  const [closeTime, setCloseTime] = useState("20:00");
  const [days, setDays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicleTypes.length) return setError("Choose at least one vehicle type");
    setBusy(true);
    setError(null);
    const res = await postJson<{ parking: { id: string } }>("/api/parkings", {
      ...form,
      pricePerDay: form.pricePerDay || null,
      lat: location.lat,
      lng: location.lng,
      vehicleTypes,
      availability: { is24x7, openTime, closeTime, days },
      images,
    });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    router.push("/dashboard");
    router.refresh();
  }

  const section = "card space-y-4 p-5";
  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <section className={section}>
        <h2 className="font-semibold">1. About the spot</h2>
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className="input" placeholder="e.g. Covered car spot near 5th Block" maxLength={80} value={form.title} onChange={set("title")} required />
        </div>
        <div>
          <label className="label">Vehicle type</label>
          <div className="grid grid-cols-2 gap-2">
            {(["car", "bike"] as const).map((t) => (
              <label key={t} className={`cursor-pointer rounded-xl border p-3 text-center font-medium capitalize ${vehicleTypes.includes(t) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-300"}`}>
                <input type="checkbox" className="sr-only" checked={vehicleTypes.includes(t)} onChange={() => setVehicleTypes(toggle(vehicleTypes, t))} />
                {t === "car" ? "🚗" : "🏍️"} {t}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="slots">Number of vehicles that fit</label>
          <input id="slots" type="number" min={1} max={50} className="input" value={form.totalSlots} onChange={set("totalSlots")} required />
        </div>
        <div>
          <label className="label" htmlFor="desc">Instructions for parkers <span className="font-normal text-slate-400">(optional)</span></label>
          <textarea id="desc" className="input min-h-20" maxLength={500} placeholder="Gate code, landmark, rules…" value={form.description} onChange={set("description")} />
        </div>
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. Location</h2>
        <div>
          <label className="label" htmlFor="address">Address</label>
          <input id="address" className="input" placeholder="House no., street, landmark" maxLength={200} value={form.address} onChange={set("address")} required />
        </div>
        <LocationPicker value={location} onChange={setLocation} />
      </section>

      <section className={section}>
        <h2 className="font-semibold">3. Price & availability</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="pph">Price per hour (₹)</label>
            <input id="pph" type="number" min={1} className="input" value={form.pricePerHour} onChange={set("pricePerHour")} required />
          </div>
          <div>
            <label className="label" htmlFor="ppd">Price per day (₹) <span className="font-normal text-slate-400">(opt.)</span></label>
            <input id="ppd" type="number" min={1} className="input" value={form.pricePerDay} onChange={set("pricePerDay")} />
          </div>
        </div>
        <label className="flex items-center gap-3">
          <input type="checkbox" className="size-5 accent-brand-600" checked={is24x7} onChange={(e) => setIs24x7(e.target.checked)} />
          <span className="font-medium">Available 24×7</span>
        </label>
        {!is24x7 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="open">Opens</label>
                <input id="open" type="time" className="input" value={openTime} onChange={(e) => setOpenTime(e.target.value)} required />
              </div>
              <div>
                <label className="label" htmlFor="close">Closes</label>
                <input id="close" type="time" className="input" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} required />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DAY_NAMES.map((d, i) => (
                <button type="button" key={d} onClick={() => setDays(toggle(days, i))}
                  className={`min-h-10 min-w-11 rounded-lg border px-2.5 text-sm font-medium ${days.includes(i) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-300 text-slate-500"}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className={section}>
        <h2 className="font-semibold">4. Photos</h2>
        <p className="text-sm text-slate-500">Clear photos of the spot and entrance build trust and get more bookings.</p>
        <ImageUploader images={images} onChange={setImages} />
      </section>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <MobileActionBar>
        <button className="btn btn-primary btn-lg w-full" disabled={busy}>{busy ? "Publishing…" : "Publish listing"}</button>
      </MobileActionBar>
    </form>
  );
}
