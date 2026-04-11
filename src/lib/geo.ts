/** Haversine distance in km */
export function haversine(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** ETA in minutes assuming ~30 km/h average in Kampala */
export function etaMinutes(distKm: number): number {
  return Math.max(1, Math.round((distKm / 30) * 60));
}

/** Price estimate in UGX */
export function estimatePrice(
  service: string,
  distKm: number
): { low: number; high: number } {
  const base: Record<string, number> = {
    wiring: 80000,
    repair: 50000,
    appliance: 70000,
    emergency: 120000,
  };
  const b = base[service] ?? 60000;
  const travel = Math.round(distKm * 3000);
  return { low: b + travel, high: Math.round((b + travel) * 1.4) };
}

export function formatUGX(amount: number): string {
  return `UGX ${amount.toLocaleString()}`;
}

/** Linear interpolation */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
