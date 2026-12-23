import { APP_TZ, APP_TZ_OFFSET } from "./config";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_NAMES = WEEKDAYS;

const partsFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  weekday: "short",
  hourCycle: "h23",
});

/** Wall-clock parts of a date in the app time zone (IST). */
export function localParts(d: Date) {
  const p = Object.fromEntries(partsFmt.formatToParts(d).map((x) => [x.type, x.value]));
  const hour = Number(p.hour);
  const minute = Number(p.minute);
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    weekday: WEEKDAYS.indexOf(p.weekday),
    minutes: hour * 60 + minute,
    dateKey: `${p.year}-${p.month}-${p.day}`,
  };
}

export function startOfMonthLocal(d = new Date()) {
  const p = localParts(d);
  return new Date(`${p.year}-${String(p.month).padStart(2, "0")}-01T00:00:00${APP_TZ_OFFSET}`);
}

export function hhmmToMinutes(s: string) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

/** "YYYY-MM-DDTHH:mm" in IST, for <input type="datetime-local">. */
export function toLocalInputValue(d: Date) {
  const p = localParts(d);
  const hh = String(Math.floor(p.minutes / 60)).padStart(2, "0");
  const mm = String(p.minutes % 60).padStart(2, "0");
  return `${p.dateKey}T${hh}:${mm}`;
}

/** Parses a datetime-local value as IST regardless of the browser's own time zone. */
export function fromLocalInputValue(v: string) {
  return new Date(`${v}:00${APP_TZ_OFFSET}`);
}
