import { APP_TZ } from "./config";

export function formatINR(amount: number) {
  return "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function formatDateTime(iso: string | Date) {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: APP_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTime(iso: string | Date) {
  return new Date(iso).toLocaleTimeString("en-IN", { timeZone: APP_TZ, hour: "numeric", minute: "2-digit" });
}

/** "Tue, 23 Dec, 6:00 pm → 9:00 pm" (end date shown only if it differs). */
export function formatRange(startIso: string, endIso: string) {
  const sameDay =
    new Date(startIso).toLocaleDateString("en-IN", { timeZone: APP_TZ }) ===
    new Date(endIso).toLocaleDateString("en-IN", { timeZone: APP_TZ });
  return `${formatDateTime(startIso)} → ${sameDay ? formatTime(endIso) : formatDateTime(endIso)}`;
}

export function maskPhone(phone: string) {
  return `+91 ${phone.slice(0, 2)}xxxxxx${phone.slice(-2)}`;
}
