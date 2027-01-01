/**
 * Weapon-Map Synergy & Optimal Range Calibration (`Phase 2 FPS v10`)
 * پیاده‌سازی کالیبراسیون برد مؤثر هر سلاح (`Optimal Range Bands` و `Damage Falloff` از اسکیل `fps-shooter`)
 * و سیستم هماهنگی سلاح تخصصی هر نقشه (`Weapon-Map Signature Synergy` از اسکیل `level-design`).
 */

import { isPlayerInSniperVantage } from "./layouts";
import type { MapId, TacticalMedalId, WeaponId } from "./types";

export interface WeaponRangeBandSpec {
  weaponId: WeaponId;
  optimalMin: number;
  optimalMax: number;
  falloffMax: number;
  minMultiplier: number;
  optimalBonusMult: number;
  rangeBandLabelFa: string;
}

export interface WeaponMapSynergyProfile {
  active: boolean;
  mapId: MapId;
  weaponId: WeaponId;
  signatureWeapon: WeaponId;
  recoilMult: number;
  moveSpreadMult: number;
  scopeStabilityMult: number;
  ammoRefundOnMovingHit: number;
  synergyScoreMult: number;
  badgeLabelFa: string;
  bonusDescFa: string;
}

export interface EvaluateShotSynergyParams {
  mapId: MapId;
  weaponId: WeaponId;
  distanceMeters: number;
  playerX: number;
  playerJumpY: number;
  playerWorldZ: number;
  isMovingFast: boolean;
  inCaptureZone: boolean;
}

export interface ShotSynergyOutcome {
  synergyActive: boolean;
  inOptimalRange: boolean;
  inSniperVantage: boolean;
  scoreMult: number;
  ammoRefund: number;
  medal: TacticalMedalId | null;
  medalBadgeFa: string;
}

/** جدول نگاشت ۲ نقشهٔ تخصصی به ازای هر یک از ۴ کلاس سلاح (`Phase 2 FPS v10`) */
export const MAP_SIGNATURE_WEAPON: Record<MapId, WeaponId> = {
  dust: "shotgun",
  citadel: "shotgun",
  range: "smg",
  cyber: "smg",
  arch: "rifle",
  snow: "rifle",
  orbital: "sniper",
  nexus: "sniper",
};

/** باندهای برد مؤثر و افت فاصلهٔ ۴ سلاح بر اساس فرمول اسکیل `fps-shooter` */
export const WEAPON_RANGE_BANDS: Record<WeaponId, WeaponRangeBandSpec> = {
  shotgun: {
    weaponId: "shotgun", optimalMin: 0, optimalMax: 8.8, falloffMax: 16.5,
    minMultiplier: 0.85, optimalBonusMult: 1.28, rangeBandLabelFa: "نبرد نزدیک ضربتی (۰ تا ۹ متر)",
  },
  smg: {
    weaponId: "smg", optimalMin: 2.0, optimalMax: 11.8, falloffMax: 20.0,
    minMultiplier: 0.9, optimalBonusMult: 1.22, rangeBandLabelFa: "برد نزدیک-میانی سرعتی (۲ تا ۱۲ متر)",
  },
  rifle: {
    weaponId: "rifle", optimalMin: 5.5, optimalMax: 16.5, falloffMax: 26.0,
    minMultiplier: 0.92, optimalBonusMult: 1.2, rangeBandLabelFa: "برد میانی متوازن (۵.۵ تا ۱۶.۵ متر)",
  },
  sniper: {
    weaponId: "sniper", optimalMin: 10.5, optimalMax: 34.0, falloffMax: 42.0,
    minMultiplier: 0.92, optimalBonusMult: 1.38, rangeBandLabelFa: "برد بلند تک‌تیراندازی (+۱۰.۵ متر)",
  },
};

const ACTIVE_SYNERGY_BY_WEAPON: Record<
  WeaponId,
  Omit<WeaponMapSynergyProfile, "active" | "mapId" | "weaponId" | "signatureWeapon">
> = {
  shotgun: {
    recoilMult: 0.82, moveSpreadMult: 0.72, scopeStabilityMult: 1.15,
    ammoRefundOnMovingHit: 1, synergyScoreMult: 1.22,
    badgeLabelFa: "💥 یورشگر CQB",
    bonusDescFa: "+۲۲٪ امتیاز نزدیک‌زنی + لگد کمتر و بازگشت ۱ فشنگ در حرکت",
  },
  smg: {
    recoilMult: 0.78, moveSpreadMult: 0.5, scopeStabilityMult: 1.2,
    ammoRefundOnMovingHit: 3, synergyScoreMult: 1.18,
    badgeLabelFa: "⚡ رگبار متحرک",
    bonusDescFa: "−۵۰٪ پراکندگی تیر در حرکت/اسلاید + بازگشت ۳ تیر با هر اصابت متحرک",
  },
  rifle: {
    recoilMult: 0.7, moveSpreadMult: 0.78, scopeStabilityMult: 1.35,
    ammoRefundOnMovingHit: 1, synergyScoreMult: 1.2,
    badgeLabelFa: "🔫 دیدبان تاکتیکی",
    bonusDescFa: "−۳۰٪ پس‌زنی عمودی + پاداش امتیاز دیدبانی از بالکن‌های طبقهٔ دوم",
  },
  sniper: {
    recoilMult: 0.75, moveSpreadMult: 0.8, scopeStabilityMult: 1.8,
    ammoRefundOnMovingHit: 1, synergyScoreMult: 1.28,
    badgeLabelFa: "🎯 شکارچی دوربرد",
    bonusDescFa: "+۸۰٪ پایداری اسکوپ روی سکوهای مرتفع + ضریب ۱.۶× شلیک دوربرد",
  },
};

export function isWeaponMapSynergyActive(mapId: MapId, weaponId: WeaponId): boolean {
  return MAP_SIGNATURE_WEAPON[mapId] === weaponId;
}

export function getWeaponMapSynergyProfile(mapId: MapId, weaponId: WeaponId): WeaponMapSynergyProfile {
  const signatureWeapon = MAP_SIGNATURE_WEAPON[mapId] ?? "rifle";
  if (signatureWeapon !== weaponId) {
    return {
      active: false, mapId, weaponId, signatureWeapon,
      recoilMult: 1.0, moveSpreadMult: 1.0, scopeStabilityMult: 1.0,
      ammoRefundOnMovingHit: 0, synergyScoreMult: 1.0,
      badgeLabelFa: "استاندارد",
      bonusDescFa: "برای فعال‌سازی پاداش هماهنگی، سلاح تخصصی این نقشه را انتخاب کن",
    };
  }
  return { active: true, mapId, weaponId, signatureWeapon, ...ACTIVE_SYNERGY_BY_WEAPON[weaponId] };
}

/** محاسبهٔ ضریب امتیاز/آسیب، بازگشت خشاب و مدال تاکتیکی شلیک بر اساس برد و هماهنگی سلاح-نقشه */
export function evaluateShotRangeSynergy(params: EvaluateShotSynergyParams): ShotSynergyOutcome {
  const { mapId, weaponId, distanceMeters, playerX, playerJumpY, playerWorldZ, isMovingFast, inCaptureZone } = params;
  const profile = getWeaponMapSynergyProfile(mapId, weaponId);
  const band = WEAPON_RANGE_BANDS[weaponId] ?? WEAPON_RANGE_BANDS.rifle;
  const inOptimalRange = distanceMeters >= band.optimalMin && distanceMeters <= band.optimalMax;
  const inSniperVantage = isPlayerInSniperVantage(playerX, playerJumpY, playerWorldZ, mapId);

  let rangeMult = 1.0;
  if (inOptimalRange) rangeMult = band.optimalBonusMult;
  else if (distanceMeters > band.optimalMax) {
    const t = Math.min(1, (distanceMeters - band.optimalMax) / Math.max(1, band.falloffMax - band.optimalMax));
    rangeMult = 1 - t * (1 - band.minMultiplier);
  }

  const isLongshot = distanceMeters >= 11.2 && (weaponId === "sniper" || weaponId === "rifle" || distanceMeters >= 13.0);
  const isCloseBreach = distanceMeters > 0 && distanceMeters <= 7.2 && (weaponId === "shotgun" || weaponId === "smg");
  let scoreMult = rangeMult * (profile.active ? profile.synergyScoreMult : 1.0);
  if (isLongshot && weaponId === "sniper" && profile.active) scoreMult = Math.max(scoreMult, 1.6);
  else if (inSniperVantage && (weaponId === "sniper" || weaponId === "rifle")) scoreMult *= 1.15;

  let medal: TacticalMedalId | null = null;
  let medalBadgeFa = "";
  if (inCaptureZone) { medal = "zone-control"; medalBadgeFa = " 📡زون×۲"; }
  else if (isLongshot) { medal = "longshot"; medalBadgeFa = ` 🎯دوربرد(${Math.round(distanceMeters)}m)!`; }
  else if (isCloseBreach) { medal = "close-breach"; medalBadgeFa = " 💥ضربتی!"; }
  else if (profile.active && inOptimalRange) { medal = "synergy-strike"; medalBadgeFa = " ⚡هماهنگی!"; }

  return {
    synergyActive: profile.active, inOptimalRange, inSniperVantage,
    scoreMult: Math.round(scoreMult * 100) / 100,
    ammoRefund: profile.active && (isMovingFast || inSniperVantage) ? profile.ammoRefundOnMovingHit : 0,
    medal, medalBadgeFa,
  };
}
