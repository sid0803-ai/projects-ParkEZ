/**
 * Price for a stay, in whole rupees. Charged per started hour; when a day rate exists,
 * each full 24h block is charged at the day rate and the remainder is capped at one day.
 */
export function calculateAmount(hours: number, pricePerHour: number, pricePerDay: number | null) {
  const billedHours = Math.max(1, Math.ceil(hours));
  const hourly = billedHours * pricePerHour;
  if (!pricePerDay) return hourly;
  const days = Math.floor(billedHours / 24);
  const rest = billedHours % 24;
  return Math.min(hourly, days * pricePerDay + Math.min(rest * pricePerHour, pricePerDay));
}
