/**
 * استور مبتنی بر Object Pool برای اعداد امتیاز و ضرایب کمبو (`Floating Score & Combo Popups`).
 * مطابق اسکیل‌های `game-feel` و `performance-optimization`:
 * - تخصیص از پیش انجام‌شده (سقف ۲۴ اسلات) بدون ایجاد/حذف مداوم اشیاء در حافظه
 * - حرکت روی منحنی پرتابی (Quadratic Bezier Arc) از محل کلیک به سمت شمارندهٔ امتیاز در HUD
 */

import { clamp01, easeOutBack, easeOutCubic } from "./trauma-math";
import { FloatingPopupItem, FloatingPopupSpawn } from "./types";

export const MAX_POOLED_POPUPS = 24;

function createEmptySlot(id: number): FloatingPopupItem {
  return {
    id,
    active: false,
    label: "",
    sublabel: "",
    startX: 0,
    startY: 0,
    targetX: 0,
    targetY: 0,
    driftX: 0,
    x: 0,
    y: 0,
    scale: 1,
    opacity: 0,
    tone: "emerald",
    tier: "medium",
    elapsedMs: 0,
    durationMs: 520,
  };
}

/** محاسبهٔ نقطه روی منحنی درجه دوم Bezier برای پرواز قوسی امتیاز به سمت HUD */
export function samplePopupArc(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  driftX: number,
  progress01: number,
): { x: number; y: number } {
  const t = easeOutCubic(progress01);
  const inv = 1 - t;
  const ctrlX = (startX + targetX) * 0.5 + driftX;
  const ctrlY = Math.min(startY, targetY) - 44;
  const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * targetX;
  const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * targetY;
  return { x, y };
}

export class FloatingPopupsStore {
  private readonly pool: FloatingPopupItem[];
  private nextSeq = 1;

  constructor(capacity: number = MAX_POOLED_POPUPS) {
    this.pool = Array.from({ length: capacity }, (_, i) => createEmptySlot(i));
  }

  /** اسپاون یک پاپ‌آپ جدید در اولین اسلات آزاد (یا بازیافت قدیمی‌ترین اسلات) */
  spawn(input: FloatingPopupSpawn): FloatingPopupItem {
    let slot = this.pool.find((item) => !item.active);
    if (!slot) {
      slot = this.pool.reduce((oldest, item) =>
        item.elapsedMs > oldest.elapsedMs ? item : oldest,
      );
    }

    const seq = this.nextSeq++;
    const driftSeed = ((seq * 67) % 49) - 24; // بازهٔ قطعی [-24, +24] پیکسل
    const startX = input.startX;
    const startY = input.startY;
    const targetX = input.targetX ?? startX + driftSeed;
    const targetY = input.targetY ?? startY - 64;

    slot.id = seq;
    slot.active = true;
    slot.label = input.label;
    slot.sublabel = input.sublabel ?? "";
    slot.startX = startX;
    slot.startY = startY;
    slot.targetX = targetX;
    slot.targetY = targetY;
    slot.driftX = driftSeed;
    slot.x = startX;
    slot.y = startY;
    slot.scale = 1.25;
    slot.opacity = 1;
    slot.tone = input.tone ?? "emerald";
    slot.tier = input.tier ?? "medium";
    slot.elapsedMs = 0;
    slot.durationMs = Math.max(200, input.durationMs ?? 520);

    return slot;
  }

  /** به‌روزرسانی تمام پاپ‌آپ‌های فعال بر حسب میلی‌ثانیه (`dtMs`) */
  step(dtMs: number): FloatingPopupItem[] {
    if (dtMs <= 0) return this.getActive();

    for (const item of this.pool) {
      if (!item.active) continue;
      item.elapsedMs += dtMs;
      if (item.elapsedMs >= item.durationMs) {
        item.active = false;
        item.opacity = 0;
        continue;
      }

      const progress = clamp01(item.elapsedMs / item.durationMs);
      const pos = samplePopupArc(
        item.startX,
        item.startY,
        item.targetX,
        item.targetY,
        item.driftX,
        progress,
      );
      item.x = pos.x;
      item.y = pos.y;
      item.scale =
        progress < 0.35
          ? easeOutBack(progress / 0.35)
          : Math.max(0.75, 1 - (progress - 0.35) * 0.3);
      item.opacity = progress < 0.75 ? 1 : clamp01(1 - (progress - 0.75) / 0.25);
    }

    return this.getActive();
  }

  getActive(): FloatingPopupItem[] {
    return this.pool.filter((item) => item.active);
  }

  clear(): void {
    for (const item of this.pool) {
      item.active = false;
      item.opacity = 0;
      item.elapsedMs = 0;
    }
  }
}
