/**
 * optics.ts — سیستم اسکوپ اپتیکی چندحالته (ADS)، پروفایل رتیکل سلاح‌ها،
 * زوم متغیر سهسطحی (`1.5× / 2.5× / 4.5×`) و مکانیک حبس نفس (`stepScopeBreath`) (`Phase 4 FPS v7`).
 */

import { SCOPE_FOV_MAX } from "./constants";
import type { SceneBridge, WeaponId } from "./types";

export type ReticleStyle = "reflex" | "holo" | "choke" | "sniper-mil";

export const ZOOM_STEPS = [1.5, 2.5, 4.5] as const;
export type ZoomMagnification = (typeof ZOOM_STEPS)[number];

export interface OpticProfile {
  weaponId: WeaponId;
  reticle: ReticleStyle;
  nameFa: string;
  defaultZoomIdx: number;
  zoomLevels: readonly number[];
  /** ضریب کاهش پراکندگی گلوله در حالت اسکوپ (ADS) */
  adsSpreadMult: number;
  /** ضریب کاهش لگد عمودی و دوربین در حالت اسکوپ (ADS) */
  adsRecoilMult: number;
  /** دامنهٔ نوسان طبیعی دست در حالت اسکوپ (رادیان) */
  swayAmpRad: number;
  /** فرکانس نوسان تنفس در حالت اسکوپ (هرتز) */
  swayFreqHz: number;
}

export const OPTIC_PROFILES: Record<WeaponId, OpticProfile> = {
  rifle: {
    weaponId: "rifle",
    reticle: "reflex",
    nameFa: "رد-دات تاکتیکی (Reflex)",
    defaultZoomIdx: 1,
    zoomLevels: ZOOM_STEPS,
    adsSpreadMult: 0.08,
    adsRecoilMult: 0.52,
    swayAmpRad: 0.0018,
    swayFreqHz: 1.35,
  },
  smg: {
    weaponId: "smg",
    reticle: "holo",
    nameFa: "هولوگرافیک نئون (Holo-Sight)",
    defaultZoomIdx: 0,
    zoomLevels: ZOOM_STEPS,
    adsSpreadMult: 0.14,
    adsRecoilMult: 0.58,
    swayAmpRad: 0.0015,
    swayFreqHz: 1.65,
  },
  shotgun: {
    weaponId: "shotgun",
    reticle: "choke",
    nameFa: "حلقهٔ متمرکز چوک (Choke Ring)",
    defaultZoomIdx: 0,
    zoomLevels: ZOOM_STEPS,
    adsSpreadMult: 0.25,
    adsRecoilMult: 0.64,
    swayAmpRad: 0.0012,
    swayFreqHz: 1.2,
  },
  sniper: {
    weaponId: "sniper",
    reticle: "sniper-mil",
    nameFa: "اسکوپ میل-دات دوربرد (Mil-Dot)",
    defaultZoomIdx: 2,
    zoomLevels: ZOOM_STEPS,
    adsSpreadMult: 0.0,
    adsRecoilMult: 0.42,
    swayAmpRad: 0.0032,
    swayFreqHz: 1.05,
  },
};

export function getOpticProfile(weaponId: WeaponId): OpticProfile {
  return OPTIC_PROFILES[weaponId] ?? OPTIC_PROFILES.rifle;
}

/** چرخش پله‌ای بین سطوح زوم `[1.5, 2.5, 4.5]` با کلید `Z` یا اسکرول ماوس */
export function cycleScopeZoomIndex(
  currentIdx: number | undefined,
  delta = 1,
  weaponId: WeaponId = "rifle",
): number {
  const profile = getOpticProfile(weaponId);
  const count = profile.zoomLevels.length;
  const base = typeof currentIdx === "number" ? currentIdx : profile.defaultZoomIdx;
  return ((base + delta) % count + count) % count;
}

/** دریافت ضریب بزرگ‌نمایی فعلی اسکوپ (`1.5`، `2.5` یا `4.5`) */
export function getActiveZoomMagnification(
  b: Pick<SceneBridge, "weaponId" | "scopeZoomIdx">,
): number {
  const profile = getOpticProfile(b.weaponId);
  const idx =
    typeof b.scopeZoomIdx === "number" && b.scopeZoomIdx >= 0 && b.scopeZoomIdx < profile.zoomLevels.length
      ? b.scopeZoomIdx
      : profile.defaultZoomIdx;
  return profile.zoomLevels[idx] ?? 1.5;
}

/** محاسبهٔ زاویهٔ دید (`FOV`) هدف در حالت اسکوپ بر اساس سطح زوم و کلاس سلاح */
export function computeScopedTargetFov(
  baseFov: number,
  zoomMag: number,
  weaponFovDelta: number,
): number {
  const safeZoom = Math.max(1.2, zoomMag);
  const rawFov = baseFov / safeZoom + weaponFovDelta * 0.35;
  return Math.max(14, Math.min(SCOPE_FOV_MAX, Math.min(rawFov, baseFov - 8)));
}

/**
 * گام خالص حبس نفس (`Hold Breath`) و محاسبهٔ نوسان اپتیکی اسکوپ در هر فریم:
 * - نگه‌داشتن `Shift` در حین `scoping` نوسان دوربین را ۹۲٪ تثبیت می‌کند و استامینا را مصرف می‌کند.
 * - رها کردن `Shift` یا خروج از اسکوپ استامینا را بازسازی می‌کند.
 */
export function stepScopeBreath(
  b: SceneBridge,
  dt: number,
  elapsedSec = 0,
): { swayYaw: number; swayPitch: number; stabilized: boolean } {
  const prevStamina = typeof b.scopeStamina === "number" ? b.scopeStamina : 1;

  if (!b.scoping) {
    b.holdingBreath = false;
    b.scopeStamina = Math.min(1, prevStamina + dt * 0.32);
    return { swayYaw: 0, swayPitch: 0, stabilized: false };
  }

  const wantsHold = Boolean(b.keys.shift);
  const canHold = wantsHold && (b.holdingBreath ? prevStamina > 0.01 : prevStamina > 0.15);

  if (canHold) {
    b.holdingBreath = true;
    b.scopeStamina = Math.max(0, prevStamina - dt * 0.34);
    if (b.scopeStamina <= 0.01) b.holdingBreath = false;
  } else {
    b.holdingBreath = false;
    b.scopeStamina = Math.min(1, prevStamina + dt * 0.26);
  }

  const profile = getOpticProfile(b.weaponId);
  const damp = b.holdingBreath ? 0.08 : 1.0;
  const phase = elapsedSec * profile.swayFreqHz * Math.PI * 2;
  const swayYaw = Math.sin(phase) * profile.swayAmpRad * damp;
  const swayPitch = Math.cos(phase * 0.5) * profile.swayAmpRad * 0.75 * damp;

  return { swayYaw, swayPitch, stabilized: Boolean(b.holdingBreath) };
}
