"use client";

/**
 * pickups — موتور منطق خالص پاورآپ‌های تاکتیکی میدان (فاز V4-FPS-5.1 نقشه راه نسل چهارم).
 *
 * ماژول خالص بدون وابستگی به React یا THREE — قابل تست مستقیم در node:test.
 * سه بستهٔ تاکتیکی بدون هیچ برچسب متنی واژه‌ای (رعایت کامل ADR-005):
 * ۱) medkit («بستهٔ احیا» — +۱ قلب تا سقف HEARTS)
 * ۲) chrono («ساعت شنی تمرکز» — ۵ ثانیه کاهش سرعت حرکت هدف‌ها + زمان اضافه)
 * ۳) aegis («سپر محافظ واژه» — خنثی‌سازی خودکار ۱ خطای بعدی یا برخورد قفس)
 */

export type PickupKind = "medkit" | "chrono" | "aegis";

export interface PickupSpec {
  kind: PickupKind;
  x: number;
  z: number;
  until: number;
}

export interface PickupMeta {
  titleFa: string;
  descFa: string;
  colorHex: number;
  emissiveHex: number;
}

export const PICKUP_WINDOW_MS = 9500;

export const PICKUP_META: Record<PickupKind, PickupMeta> = {
  medkit: {
    titleFa: "بستهٔ احیا (+۱ ❤)",
    descFa: "یک قلب ازدست‌رفته بازیابی شد!",
    colorHex: 0x10b981,
    emissiveHex: 0x059669,
  },
  chrono: {
    titleFa: "ساعت شنی تمرکز (⏳)",
    descFa: "۵ ثانیه اسلوموشن هدف‌ها + ۳ ثانیه زمان اضافه!",
    colorHex: 0x38bdf8,
    emissiveHex: 0x0284c7,
  },
  aegis: {
    titleFa: "سپر محافظ ایجیس (🛡️)",
    descFa: "سپر محافظ فعال شد — خطای بعدی یا برخورد قفس خنثی می‌شود!",
    colorHex: 0xfbbf24,
    emissiveHex: 0xd97706,
  },
};

/**
 * انتخاب هوشمند نوع پاورآپ بر اساس وضعیت فعلی بازیکن و کمبو.
 * اگر کمبو کمتر از ۳ باشد پاورآپی ظاهر نمی‌شود.
 */
export function choosePickupKind(
  hearts: number,
  maxHearts: number,
  aegisActive: boolean,
  comboCount: number,
): PickupKind | null {
  if (comboCount < 3) return null;
  if (hearts < maxHearts) return "medkit";
  if (!aegisActive && comboCount >= 4) return "aegis";
  return "chrono";
}

/**
 * بررسی اینکه آیا بازیکن در شعاع جذب فیزیکی پاورآپ (حرکت WASD از روی آن) قرار دارد یا خیر.
 */
export function pickupInRange(
  px: number,
  pwz: number,
  pickup: PickupSpec | null | undefined,
  now: number,
  radius = 1.35,
): boolean {
  if (!pickup || now >= pickup.until) return false;
  return Math.hypot(px - pickup.x, pwz - pickup.z) <= radius;
}
