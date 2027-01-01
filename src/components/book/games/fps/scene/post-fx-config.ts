/**
 * post-fx-config.ts — پیکربندی و کارخانهٔ `EffectComposer` رسمی `three/addons/postprocessing/*`:
 * 1) `RenderPass` با بافر `HalfFloatType` (HDR روی WebGL2)
 * 2) `GTAOPass` نیم‌رزولوشن و ظریف (فقط `Tier 0`)
 * 3) `UnrealBloomPass` نیم‌رزولوشن و انتخابی (`threshold: 1.05`, `strength: 0.34`, `radius: 0.45`)
 * 4) `OutputPass` برای اعمال `ACESFilmicToneMapping` و تبدیل `Linear -> sRGB`
 * (`FPS v14 Phase 5 · Item 10`).
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import type { Quality } from "../constants";
import type { GpuBudgetTier } from "./gpu-budget-governor";
import { createSubtleGtaoPass } from "./ao-pass-config";

export const POST_FX_DEFAULTS = {
  bloomThreshold: 1.28,
  bloomStrength: 0.14,
  bloomRadius: 0.3,
  bloomResolutionScale: 0.5,
} as const;

export interface PostFxFlags {
  useComposer: boolean;
  bloomEnabled: boolean;
  aoEnabled: boolean;
}

export interface PostFxBundle {
  composer: EffectComposer;
  renderPass: RenderPass;
  gtaoPass: GTAOPass;
  bloomPass: UnrealBloomPass;
  outputPass: OutputPass;
  renderTarget: THREE.WebGLRenderTarget;
  dispose: () => void;
}

/** تعیین وضعیت فعال‌سازی `EffectComposer`، `Bloom` و `GTAO` بر اساس کیفیت، رندرر و بودجهٔ GPU */
export function resolvePostFxFlags(
  quality: Quality,
  isSoftwareGl: boolean,
  tier: GpuBudgetTier = 0,
): PostFxFlags {
  const highGpu = quality === "high" && !isSoftwareGl;
  return {
    useComposer: highGpu && tier < 2,
    bloomEnabled: highGpu && tier < 2,
    aoEnabled: highGpu && tier === 0,
  };
}

/** ساخت زنجیرهٔ `EffectComposer` آمادهٔ رندر HDR با پاس‌های رسمی `mrdoob/three.js` */
export function createPostFxComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
): PostFxBundle {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const halfW = Math.max(1, Math.round(safeW * POST_FX_DEFAULTS.bloomResolutionScale));
  const halfH = Math.max(1, Math.round(safeH * POST_FX_DEFAULTS.bloomResolutionScale));

  const renderTarget = new THREE.WebGLRenderTarget(safeW, safeH, {
    type: renderer.capabilities.isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: 0,
  });

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setSize(safeW, safeH);

  const renderPass = new RenderPass(scene, camera);
  const gtaoPass = createSubtleGtaoPass(scene, camera, safeW, safeH);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(halfW, halfH),
    POST_FX_DEFAULTS.bloomStrength,
    POST_FX_DEFAULTS.bloomRadius,
    POST_FX_DEFAULTS.bloomThreshold,
  );
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(gtaoPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  return {
    composer,
    renderPass,
    gtaoPass,
    bloomPass,
    outputPass,
    renderTarget,
    dispose: () => {
      gtaoPass.dispose?.();
      bloomPass.dispose?.();
      outputPass.dispose?.();
      renderTarget.dispose();
      composer.dispose();
    },
  };
}
