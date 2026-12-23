import type { Availability } from "./types";
import { DAY_NAMES, hhmmToMinutes, localParts } from "./time";

/** Returns a user-facing reason why [start, end) falls outside the opening hours, or null if it fits. */
export function checkAvailability(av: Availability, start: Date, end: Date): string | null {
  if (av.is24x7) return null;
  const s = localParts(start);
  const e = localParts(end);
  const hours = `${av.openTime}–${av.closeTime}`;
  if (!av.days.includes(s.weekday)) return `This spot is closed on ${DAY_NAMES[s.weekday]}.`;
  if (s.dateKey !== e.dateKey) return `This spot is open ${hours}, so the booking must end the same day.`;
  if (s.minutes < hhmmToMinutes(av.openTime) || e.minutes > hhmmToMinutes(av.closeTime)) {
    return `This spot is only open ${hours}.`;
  }
  return null;
}

export function describeDays(days: number[]) {
  const sorted = [...days].sort();
  if (sorted.length === 7) return "Every day";
  if (sorted.join() === "1,2,3,4,5") return "Mon–Fri";
  if (sorted.join() === "1,2,3,4,5,6") return "Mon–Sat";
  return sorted.map((d) => DAY_NAMES[d]).join(", ");
}

export function describeAvailability(av: Availability) {
  if (av.is24x7) return "Open 24×7";
  return `${av.openTime}–${av.closeTime} · ${describeDays(av.days)}`;
}
