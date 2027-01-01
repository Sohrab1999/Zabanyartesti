/**
 * muzzle-flash-hdr.tsx — محاسبهٔ رنگ/شدت HDR لحظهٔ شلیک سرلوله و نور پویای کوتاه (~50ms)
 * جهت عبور تمیز از آستانهٔ `1.05` در `UnrealBloomPass` بدون سفیدشدن کل صفحه (`FPS v15 Phase 2`).
 */

import * as THREE from "three";

export const MUZZLE_HDR_BOOST = 1.65;
export const TRACER_HDR_BOOST = 1.38;
export const MUZZLE_LIGHT_PEAK = 3.2;

export interface WeaponMotionOffsets {
  bobX: number;
  bobY: number;
  slideRollZ: number;
  landDipY: number;
}

/** اعمال شدت HDR بالای آستانهٔ Bloom (`toneMapped: false`) روی رنگ متریال بدون تخصیص شیء */
export function applyHdrColorTint(
  targetColor: THREE.Color,
  hex: string,
  hdrMultiplier: number,
): THREE.Color {
  targetColor.set(hex);
  const m = Math.max(1.0, hdrMultiplier);
  targetColor.r *= m;
  targetColor.g *= m;
  targetColor.b *= m;
  return targetColor;
}

/** محاسبهٔ افت نمایی نور `PointLight` سرلوله (`~50ms`، صفر تخصیص حافظه) */
export function computeMuzzlePointLightIntensity(muzzleDecay: number): number {
  if (muzzleDecay <= 0.04) return 0;
  return Math.pow(muzzleDecay, 1.35) * MUZZLE_LIGHT_PEAK;
}

/** محاسبهٔ وزن حرکت سلاح (`Sprint Bob`، `Slide Tilt` و `Landing Dip`) بدون تخصیص حافظه */
export function computeWeaponMotionOffsets(
  walkPhase: number,
  speedRatio: number,
  scoping: boolean,
  sliding: boolean,
  landKick: number,
  swayX: number,
  swayY: number,
): WeaponMotionOffsets {
  const moveK = Math.min(1.35, Math.max(0, speedRatio)) * (scoping ? 0.2 : 1);
  const sprintBoost = speedRatio > 1.05 && !scoping ? 1.25 : 1.0;
  return {
    bobX: Math.cos(walkPhase) * 0.013 * moveK * sprintBoost + swayX,
    bobY: Math.abs(Math.sin(walkPhase)) * -0.015 * moveK * sprintBoost + swayY,
    slideRollZ: sliding && !scoping ? 0.16 : 0,
    landDipY: -Math.max(0, landKick) * 0.22,
  };
}

/** ارتقای کنترل‌شدهٔ `toneMapped: false` روی متریال‌های شعلهٔ سرلوله در لحظهٔ مانت */
export function promoteMuzzleFlashMaterialsToHdr(
  flashMesh: THREE.Mesh | null,
  ringMesh: THREE.Mesh | null,
): void {
  if (flashMesh) {
    const fm = flashMesh.material as THREE.MeshBasicMaterial;
    if (fm.toneMapped !== false) {
      fm.toneMapped = false;
      fm.needsUpdate = true;
    }
  }
  if (ringMesh) {
    const rm = ringMesh.material as THREE.MeshBasicMaterial;
    if (rm.toneMapped !== false) {
      rm.toneMapped = false;
      rm.needsUpdate = true;
    }
  }
}
