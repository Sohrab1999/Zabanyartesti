/**
 * hud-reference-utils.ts — توابع خالص و قابل تست برای قطب‌نمای افقی زنده (Live Yaw Compass)
 * و نوار سلامت ۱۰بخشی ایمنی (`Reference v12 HUD`).
 */

export interface CompassTick {
  label: string;
  isCardinal: boolean;
  isCenter: boolean;
}

const CARDINAL_MAP: Record<number, string> = {
  0: "N",
  45: "NE",
  90: "E",
  135: "SE",
  180: "S",
  225: "SW",
  270: "W",
  315: "NW",
};

/** تبدیل زاویهٔ yaw رادیانی به درجهٔ قطب‌نما [0..360) */
export function yawToCompassHeading(yawRad: number): number {
  const deg = ((-yawRad * 180) / Math.PI) % 360;
  return (deg + 360) % 360;
}

/** تولید ۵ تیک قطب‌نما با گام ۱۵ درجه پیرامون جهت نگاه فعلی بازیکن (`240 255 N 15 30`) */
export function buildCompassTicks(yawRad: number): CompassTick[] {
  const heading = yawToCompassHeading(yawRad);
  const snapped = Math.round(heading / 15) * 15;
  return [-30, -15, 0, 15, 30].map((offset) => {
    const deg = ((snapped + offset) % 360 + 360) % 360;
    const cardinal = CARDINAL_MAP[deg];
    return {
      label: cardinal ?? String(deg),
      isCardinal: Boolean(cardinal),
      isCenter: offset === 0,
    };
  });
}

/** محاسبهٔ درصد سلامت و تعداد خانه‌های روشن از ۱۰ بخش نوار نارنجی (`Reference v12`) */
export function computeHealthSegments(
  hearts: number,
  maxHearts: number,
  totalSegments = 10,
): { pct: number; filled: number; low: boolean } {
  const safeMax = Math.max(1, maxHearts);
  const ratio = Math.max(0, Math.min(1, hearts / safeMax));
  const pct = Math.round(ratio * 100);
  const filled = Math.round(ratio * totalSegments);
  return { pct, filled, low: pct <= 30 };
}

export interface SectorCompassMarker {
  arrow: "◄" | "▲" | "►";
  distanceM: number;
  relDeg: number;
  aligned: boolean;
}

/** محاسبهٔ جهت نسبی (`◄`/`▲`/`►`) و فاصلهٔ متری بازیکن تا مرکز زون فعال برای قطب‌نما (`FPS v13 Phase 4`) */
export function computeSectorCompassMarker(
  yawRad: number,
  playerX: number,
  playerWorldZ: number,
  sectorX: number,
  sectorZ: number,
): SectorCompassMarker {
  const dx = sectorX - playerX;
  const dz = sectorZ - playerWorldZ;
  const distanceM = Math.round(Math.hypot(dx, dz));
  if (distanceM <= 2) {
    return { arrow: "▲", distanceM, relDeg: 0, aligned: true };
  }
  const fwdX = -Math.sin(yawRad);
  const fwdZ = -Math.cos(yawRad);
  const rightX = Math.cos(yawRad);
  const rightZ = -Math.sin(yawRad);
  const forwardDot = dx * fwdX + dz * fwdZ;
  const rightDot = dx * rightX + dz * rightZ;
  const relDeg = Math.round((Math.atan2(rightDot, forwardDot) * 180) / Math.PI);
  const aligned = Math.abs(relDeg) <= 22;
  const arrow: "◄" | "▲" | "►" = aligned ? "▲" : relDeg < 0 ? "◄" : "►";
  return { arrow, distanceM, relDeg, aligned };
}
