/**
 * soft-depth-capture.ts — تأمین `THREE.DepthTexture` سبک نیم‌رزولوشن (`0.5×`)
 * کاملاً ایزوله از بافرهای ping-pong `EffectComposer` جهت جلوگیری از هرگونه WebGL Feedback (`FPS v15 Phase 1`).
 * در `Tier 1+`، `low` و `Software WebGL` غیرفعال است و خروجی `null` برمی‌گرداند.
 */

import * as THREE from "three";
import type { Quality } from "../constants";
import type { GpuBudgetTier } from "./gpu-budget-governor";

export const SOFT_DEPTH_SCALE = 0.5;

export interface SoftDepthCaptureHandle {
  target: THREE.WebGLRenderTarget;
  depthTexture: THREE.DepthTexture;
  overrideMaterial: THREE.MeshBasicMaterial;
  width: number;
  height: number;
  resize: (fullWidth: number, fullHeight: number) => void;
  capture: (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    hiddenObject?: THREE.Object3D | null,
  ) => void;
  dispose: () => void;
}

/** تعیین مجاز بودن کپچر عمق نیم‌رزولوشن فقط در `high && !isSoftwareGl && tier === 0` */
export function isSoftDepthCaptureAllowed(
  quality: Quality,
  isSoftwareGl: boolean,
  tier: GpuBudgetTier = 0,
): boolean {
  return quality === "high" && !isSoftwareGl && tier === 0;
}

/** ساخت بافر عمق ایزوله (`DepthTexture` با `colorWrite: false`) برای `SoftParticles` */
export function createSoftDepthCapture(
  fullWidth: number,
  fullHeight: number,
): SoftDepthCaptureHandle {
  const toHalf = (n: number) => Math.max(1, Math.round(n * SOFT_DEPTH_SCALE));
  const width = toHalf(fullWidth);
  const height = toHalf(fullHeight);

  const depthTexture = new THREE.DepthTexture(width, height);
  depthTexture.format = THREE.DepthFormat;
  depthTexture.type = THREE.UnsignedShortType;
  depthTexture.minFilter = THREE.NearestFilter;
  depthTexture.magFilter = THREE.NearestFilter;

  const target = new THREE.WebGLRenderTarget(width, height, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    depthBuffer: true,
    stencilBuffer: false,
    depthTexture,
  });

  const overrideMaterial = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    depthTest: true,
  });

  const handle: SoftDepthCaptureHandle = {
    target,
    depthTexture,
    overrideMaterial,
    width,
    height,
    resize(nextW: number, nextH: number) {
      const hw = toHalf(nextW);
      const hh = toHalf(nextH);
      if (hw === handle.width && hh === handle.height) return;
      handle.width = hw;
      handle.height = hh;
      target.setSize(hw, hh);
    },
    capture(renderer, scene, camera, hiddenObject) {
      const prevTarget = renderer.getRenderTarget();
      const prevOverride = scene.overrideMaterial;
      const prevShadowAuto = renderer.shadowMap.autoUpdate;
      const prevVisible = hiddenObject ? hiddenObject.visible : true;
      try {
        if (hiddenObject) hiddenObject.visible = false;
        renderer.shadowMap.autoUpdate = false;
        scene.overrideMaterial = overrideMaterial;
        renderer.setRenderTarget(target);
        renderer.clear(false, true, false);
        renderer.render(scene, camera);
      } finally {
        scene.overrideMaterial = prevOverride;
        renderer.shadowMap.autoUpdate = prevShadowAuto;
        renderer.setRenderTarget(prevTarget);
        if (hiddenObject) hiddenObject.visible = prevVisible;
      }
    },
    dispose() {
      overrideMaterial.dispose();
      depthTexture.dispose();
      target.dispose();
    },
  };
  return handle;
}
