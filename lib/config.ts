export const APP_NAME = "ParkEZ";

/** The pilot runs in a single Indian locality, so all wall-clock logic uses IST. */
export const APP_TZ = "Asia/Kolkata";
export const APP_TZ_OFFSET = "+05:30";

export const DEFAULT_CENTER = {
  lat: Number(process.env.NEXT_PUBLIC_DEFAULT_LAT || 12.9352),
  lng: Number(process.env.NEXT_PUBLIC_DEFAULT_LNG || 77.6245),
};

export const DEFAULT_RADIUS_KM = 5;
export const MAX_RADIUS_KM = 20;

/** Unpaid bookings hold a slot for this long before they expire. */
export const PENDING_PAYMENT_TTL_MIN = 15;

export const MAX_BOOKING_HOURS = 24 * 7;
