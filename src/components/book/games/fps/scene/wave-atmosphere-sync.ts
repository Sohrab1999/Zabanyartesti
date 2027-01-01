/**
 * wave-atmosphere-sync.ts — هماهنگ‌سازی نرم و پیوستهٔ اتمسفر صحنه با موج بازی (`FPS v15 Phase 5`):
 * - موج ۱–۳ (`day`): روز شفاف آلپ
 * - موج ۴–۶ (`sunset`): غروب طلایی، مه ارتفاعی غلیظ‌تر، فانوس‌های روشن‌تر
 * - موج ۷+ (`night`): شفق/شب سرد آبی، فانوس‌های گرم برجسته‌تر با `Selective Bloom`
 * بدون هیچ ری‌کامپایل شیدر یا تخصیص حافظه در حلقهٔ فریم.
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";

export type WaveMood = "day" | "sunset" | "night";

export interface WaveAtmosphereTarget {
  mood: WaveMood;
  sunColor: string;
  sunMult: number;
  ambMult: number;
  hemiMult: number;
  heightFogMult: number;
  godRaysMult: number;
  lanternBoost: number;
  rayColor: string;
}

export interface WaveAtmosphereRuntime {
  sunColor: THREE.Color;
  rayColor: THREE.Color;
  sunMult: number;
  ambMult: number;
  hemiMult: number;
  heightFogMult: number;
  godRaysMult: number;
  lanternBoost: number;
  initialized: boolean;
}

/** تعیین هدف نوری و اتمسفری قطعی برای هر فاز موج */
export function resolveWaveAtmosphereTarget(spec: MapSpec, wave: number): WaveAtmosphereTarget {
  const safeWave = Math.max(1, Math.floor(wave));
  if (safeWave <= 3) {
    return {
      mood: "day",
      sunColor: spec.sunColor,
      sunMult: 0.92,
      ambMult: 0.42,
      hemiMult: 0.68,
      heightFogMult: 1.0,
      godRaysMult: 0.85,
      lanternBoost: 1.0,
      rayColor: spec.sunColor,
    };
  }
  if (safeWave <= 6) {
    return {
      mood: "sunset",
      sunColor: "#fb923c",
      sunMult: 1.0,
      ambMult: 0.38,
      hemiMult: 0.6,
      heightFogMult: 1.32,
      godRaysMult: 1.12,
      lanternBoost: 1.24,
      rayColor: "#fdba74",
    };
  }
  return {
    mood: "night",
    sunColor: "#38bdf8",
    sunMult: 0.82,
    ambMult: 0.32,
    hemiMult: 0.5,
    heightFogMult: 1.55,
    godRaysMult: 0.52,
    lanternBoost: 1.48,
    rayColor: "#7dd3fc",
  };
}

/** ساخت وضعیت زمان‌اجرای قابل درون‌یابی (یک بار هنگام مانت) */
export function createWaveAtmosphereRuntime(spec: MapSpec, wave = 1): WaveAtmosphereRuntime {
  const t = resolveWaveAtmosphereTarget(spec, wave);
  return {
    sunColor: new THREE.Color(t.sunColor),
    rayColor: new THREE.Color(t.rayColor),
    sunMult: t.sunMult,
    ambMult: t.ambMult,
    hemiMult: t.hemiMult,
    heightFogMult: t.heightFogMult,
    godRaysMult: t.godRaysMult,
    lanternBoost: t.lanternBoost,
    initialized: true,
  };
}

const _targetColor = new THREE.Color();

/** گذار نمایی نرم (Exponential Lerp) مستقل از نرخ فریم — صفر تخصیص حافظه */
export function stepWaveAtmosphereRuntime(
  cur: WaveAtmosphereRuntime,
  target: WaveAtmosphereTarget,
  dt: number,
  speed = 1.8,
): void {
  const k = Math.min(1, 1 - Math.exp(-Math.max(0, dt) * speed));
  _targetColor.set(target.sunColor);
  cur.sunColor.lerp(_targetColor, k);
  _targetColor.set(target.rayColor);
  cur.rayColor.lerp(_targetColor, k);
  cur.sunMult += (target.sunMult - cur.sunMult) * k;
  cur.ambMult += (target.ambMult - cur.ambMult) * k;
  cur.hemiMult += (target.hemiMult - cur.hemiMult) * k;
  cur.heightFogMult += (target.heightFogMult - cur.heightFogMult) * k;
  cur.godRaysMult += (target.godRaysMult - cur.godRaysMult) * k;
  cur.lanternBoost += (target.lanternBoost - cur.lanternBoost) * k;
}

/** اعمال مستقیم وضعیت درون‌یابی‌شده روی نورهای صحنه */
export function applyWaveAtmosphereToLights(
  runtime: WaveAtmosphereRuntime,
  sun: THREE.DirectionalLight | null,
  amb: THREE.AmbientLight | null,
  hemi: THREE.HemisphereLight | null,
  spec: MapSpec,
): void {
  if (sun) {
    sun.color.copy(runtime.sunColor);
    sun.intensity = spec.sunInt * runtime.sunMult;
  }
  if (amb) {
    amb.intensity = spec.ambInt * runtime.ambMult;
  }
  if (hemi) {
    const baseHemi = spec.id === "range" ? 0.86 : 0.68;
    hemi.intensity = baseHemi * runtime.hemiMult;
  }
}
