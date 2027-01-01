/**
 * ao-pass-config.ts — پیکربندی و سازندهٔ نیم‌رزولوشن و ظریف `GTAOPass`
 * از افزونهٔ رسمی `three/addons/postprocessing/GTAOPass.js` (`FPS v14 Phase 3 · Item 5`).
 * در `Tier 0` به `EffectComposer` فاز ۵ متصل می‌شود؛ در سایر Tierها و `Software WebGL` غیرفعال است.
 */

import * as THREE from "three";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";

export interface SubtleGtaoDefaults {
  resolutionScale: number;
  blendIntensity: number;
  radius: number;
  samples: number;
  pdSamples: number;
  pdRadius: number;
  lumaPhi: number;
  depthPhi: number;
  normalPhi: number;
}

export const SUBTLE_GTAO_DEFAULTS: SubtleGtaoDefaults = {
  resolutionScale: 0.5,
  blendIntensity: 0.36,
  radius: 0.34,
  samples: 12,
  pdSamples: 8,
  pdRadius: 6,
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
};

export interface GtaoRuntimeSettings {
  enabled: boolean;
  width: number;
  height: number;
  blendIntensity: number;
}

/** محاسبهٔ ابعاد نیم‌رزولوشن و وضعیت فعال‌سازی `GTAOPass` بدون تخصیص حافظه */
export function resolveGtaoPassSettings(
  aoEnabled: boolean,
  fullWidth: number,
  fullHeight: number,
): GtaoRuntimeSettings {
  const safeW = Math.max(1, Math.round(fullWidth * SUBTLE_GTAO_DEFAULTS.resolutionScale));
  const safeH = Math.max(1, Math.round(fullHeight * SUBTLE_GTAO_DEFAULTS.resolutionScale));
  return {
    enabled: Boolean(aoEnabled),
    width: safeW,
    height: safeH,
    blendIntensity: SUBTLE_GTAO_DEFAULTS.blendIntensity,
  };
}

/** ساخت نمونهٔ کالیبره‌شده و ظریف `GTAOPass` آمادهٔ تزریق درون `EffectComposer` */
export function createSubtleGtaoPass(
  scene: THREE.Scene,
  camera: THREE.Camera,
  fullWidth: number,
  fullHeight: number,
): GTAOPass {
  const settings = resolveGtaoPassSettings(true, fullWidth, fullHeight);
  const pass = new GTAOPass(scene, camera, settings.width, settings.height);
  pass.updateGtaoMaterial({
    radius: SUBTLE_GTAO_DEFAULTS.radius,
    distanceExponent: 1.4,
    thickness: 1.0,
    scale: 1.0,
    samples: SUBTLE_GTAO_DEFAULTS.samples,
  });
  pass.updatePdMaterial({
    lumaPhi: SUBTLE_GTAO_DEFAULTS.lumaPhi,
    depthPhi: SUBTLE_GTAO_DEFAULTS.depthPhi,
    normalPhi: SUBTLE_GTAO_DEFAULTS.normalPhi,
    radius: SUBTLE_GTAO_DEFAULTS.pdRadius,
    samples: SUBTLE_GTAO_DEFAULTS.pdSamples,
  });
  pass.output = GTAOPass.OUTPUT.Default;
  pass.blendIntensity = settings.blendIntensity;
  return pass;
}
