"use client";

/**
 * boss — هستهٔ خالص «رئیس واژه» در آخرین سؤال مأموریت (فاز U7-00 + فاز V4-FPS-3.2 + فاز V5-FPS-3.3).
 *
 * قابلیت‌های نسل پنجم (`V5-FPS-3.3` — فهرست چندگانهٔ رئیس‌های واژه):
 *  ۱. `sentinel` (نگهبان زرهی): ۳ حلقهٔ سپر چرخان + موج ضربه‌ای زمینی هر ۶.۵ ثانیه (نیاز به پرش).
 *  ۲. `hydra` (هایدرای چندسر): ۳ گوی انرژی چرخان در مدار بیضوی اطراف هستهٔ مرکزی.
 *  ۳. `phantom` (شبح تلپورت‌شونده): هر ۳.۵ ثانیه موقعیت افقی خود را بین چپ، مرکز و راست جابه‌جا می‌کند.
 */

import type { BossKind, MapId } from "./types";

/** آستانهٔ موج ورود اولین رئیس در حالت مأموریت و بقا */
export const BOSS_WAVE = 4;

/** مدت شارژ تله‌گراف قفس رئیس بر حسب دشواری */
export const BOSS_CHARGE_S = {
  normal: 1.0,
  hard: 0.7,
} as const;

/** کول‌داون پرتاب قفس رئیس بر حسب دشواری */
export const BOSS_CAGE_CD = {
  normal: 7.5,
  hard: 5.2,
} as const;

/** تعداد سپرهای اولیهٔ رئیس در شروع آخرین سؤال مأموریت */
export const BOSS_SHIELDS = 3;

/** دورهٔ تناوب موج ضربه‌ای زمینی رئیس واژه (ثانیه) — فاز V4-FPS-3.2 */
export const BOSS_SHOCKWAVE_INTERVAL = 6.5;

/** دورهٔ تلپورت رئیس شبح (`phantom`) در محور افقی (ثانیه) — فاز V5-FPS-3.3 */
export const BOSS_PHANTOM_TELEPORT_INTERVAL = 3.5;

/** موقعیت‌های افقی تلپورت رئیس شبح (`phantom`) */
export const BOSS_PHANTOM_LANES = [-3.8, 0, 3.8] as const;

export interface BossMeta {
  kind: BossKind;
  nameFa: string;
  subFa: string;
  colorHex: number;
  emissiveHex: number;
}

export const BOSS_META: Record<BossKind, BossMeta> = {
  sentinel: {
    kind: "sentinel",
    nameFa: "نگهبان زرهی (Sentinel)",
    subFa: "۳ سپر مداری + موج ضربه‌ای زمینی (با پرش جاخالی بده!)",
    colorHex: 0xa855f7,
    emissiveHex: 0x7e22ce,
  },
  hydra: {
    kind: "hydra",
    nameFa: "هایدرای کوانتومی (Hydra)",
    subFa: "۳ گوی انرژی مداری چرخان به دور هستهٔ مرکزی",
    colorHex: 0x06b6d4,
    emissiveHex: 0x0891b2,
  },
  phantom: {
    kind: "phantom",
    nameFa: "شبح تلپورت‌شونده (Phantom)",
    subFa: "هر ۳.۵ ثانیه بین جناح چپ، مرکز و راست تلپورت می‌کند!",
    colorHex: 0xf43f5e,
    emissiveHex: 0xe11d48,
  },
};

/**
 * انتخاب قطعی نوع رئیس واژه بر اساس نقشه و شمارهٔ موج (`V5-FPS-3.3`).
 */
export function pickBossKind(mapId: MapId, wave: number): BossKind {
  if (mapId === "cyber" || mapId === "orbital" || mapId === "nexus") {
    return wave % 2 === 0 ? "phantom" : "hydra";
  }
  if (mapId === "arch" || mapId === "snow" || mapId === "citadel") {
    return wave % 2 === 0 ? "hydra" : "sentinel";
  }
  const order: BossKind[] = ["sentinel", "hydra", "phantom"];
  return order[(Math.max(1, wave) - 1) % order.length] ?? "sentinel";
}

/** وضعیت درونی رئیس — فقط شمارندهٔ سپرها */
export interface BossState {
  shields: number;
}

/** خروجی گسستهٔ شلیک به گزینه در فاز رئیس */
export type BossHitOutcome = "normal" | "shield-crack" | "shield-deflect" | "defeat";

/** ساخت وضعیت اولیهٔ رئیس: در آخرین سؤال با ۳ سپر، در سایر سؤال‌ها غیرفعال (۰ سپر) */
export function createBossState(isFinalQuestion: boolean): BossState {
  return { shields: isFinalQuestion ? BOSS_SHIELDS : 0 };
}

/** آیا سؤالِ اندیس `qIdx` از مجموع `total` سؤال، سؤالِ رئیس است؟ (حداقل ۲ سؤال لازم است) */
export function isBossQuestion(qIdx: number, total: number): boolean {
  return total >= 2 && qIdx === total - 1;
}

/**
 * گام تصمیم‌گیری شلیک در فاز رئیس — جهش in-place روی `st.shields`.
 */
export function resolveBossShot(st: BossState, isCorrect: boolean): BossHitOutcome {
  if (st.shields <= 0) return "normal";
  if (isCorrect) {
    st.shields -= 1;
    return st.shields === 0 ? "defeat" : "shield-crack";
  }
  return "shield-deflect";
}

/**
 * محاسبهٔ خالص موج ضربه‌ای زمینی رئیس واژه (فاز V4-FPS-3.2).
 */
export function stepBossShockwave(
  prevTime: number,
  nextTime: number,
  bossActive: boolean,
  playerJumpY: number,
): { radius: number; hitPlayer: boolean } {
  if (!bossActive) return { radius: 0, hitPlayer: false };
  const phasePrev = prevTime % BOSS_SHOCKWAVE_INTERVAL;
  const phaseNext = nextTime % BOSS_SHOCKWAVE_INTERVAL;
  const waveWindow = 1.4;
  const radius = phaseNext <= waveWindow ? (phaseNext / waveWindow) * 12.5 : 0;
  const crossedImpact =
    phasePrev < 1.15 && phaseNext >= 1.15 && playerJumpY < 0.35;
  return { radius, hitPlayer: crossedImpact };
}

/**
 * محاسبهٔ موقعیت افقی لحظه‌ای رئیس شبح (`phantom` — فاز V5-FPS-3.3).
 */
export function computePhantomX(elapsedSec: number, bossKind: BossKind): { x: number; teleported: boolean } {
  if (bossKind !== "phantom") return { x: 0, teleported: false };
  const slot = Math.floor(Math.max(0, elapsedSec) / BOSS_PHANTOM_TELEPORT_INTERVAL) % BOSS_PHANTOM_LANES.length;
  const phaseInSlot = Math.max(0, elapsedSec) % BOSS_PHANTOM_TELEPORT_INTERVAL;
  return {
    x: BOSS_PHANTOM_LANES[slot] ?? 0,
    teleported: phaseInSlot < 0.08,
  };
}
