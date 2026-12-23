import type { BookingStatus, VehicleType } from "@/lib/types";

export function VerifiedBadge({ label = "Verified" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
      <svg viewBox="0 0 20 20" fill="currentColor" className="size-3.5" aria-hidden>
        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.86-9.86a.75.75 0 0 0-1.22-.88l-3.24 4.5-1.6-1.6a.75.75 0 1 0-1.06 1.06l2.22 2.22a.75.75 0 0 0 1.14-.09l3.76-5.21Z" clipRule="evenodd" />
      </svg>
      {label}
    </span>
  );
}

const STATUS: Record<BookingStatus, { label: string; cls: string }> = {
  pending_payment: { label: "Awaiting payment", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  booked: { label: "Booked", cls: "bg-brand-50 text-brand-700 ring-brand-200" },
  completed: { label: "Completed", cls: "bg-slate-100 text-slate-700 ring-slate-200" },
  cancelled: { label: "Cancelled", cls: "bg-red-50 text-red-700 ring-red-200" },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const s = STATUS[status];
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${s.cls}`}>{s.label}</span>;
}

export function VehicleChips({ types }: { types: VehicleType[] }) {
  return (
    <span className="flex gap-1">
      {types.map((t) => (
        <span key={t} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium capitalize text-slate-700">
          {t === "car" ? "🚗" : "🏍️"} {t}
        </span>
      ))}
    </span>
  );
}
