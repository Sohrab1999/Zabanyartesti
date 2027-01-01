/**
 * waterfall-flow-map.ts — بافت‌های رویه‌ای `Flow Map` (RG) و `Foam/Ripple` بی‌درز
 * و شیدرهای `Dual-Phase Flow Advection` آبشار و حوضچهٔ برخورد (`FPS v14 Phase 4 · Item 6`).
 */

import * as THREE from "three";
import type { Quality } from "../constants";
import type { GpuBudgetTier } from "./gpu-budget-governor";

export interface WaterfallTextureBundle {
  flowMap: THREE.DataTexture;
  foamRippleMap: THREE.DataTexture;
  poolRippleMap: THREE.DataTexture;
}

export interface WaterfallRenderOptions {
  dualPhase: boolean;
  foamIntensity: number;
  mistCount: number;
  softDepthFade: boolean;
}

let cachedBundle: WaterfallTextureBundle | null = null;

function periodicHash(x: number, y: number, period: number, seed: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  const n = Math.sin(px * 127.1 + py * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function periodicNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = periodicHash(x0, y0, period, seed);
  const b = periodicHash(x0 + 1, y0, period, seed);
  const c = periodicHash(x0, y0 + 1, period, seed);
  const d = periodicHash(x0 + 1, y0 + 1, period, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}

function configureDataTex(tex: THREE.DataTexture): THREE.DataTexture {
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** تولید یک‌بارهٔ Flow Vector (`RG`) و بافت‌های Foam / Ripple بی‌درز */
export function buildWaterfallTextures(): WaterfallTextureBundle {
  if (cachedBundle) return cachedBundle;

  const flowSize = 64;
  const flowData = new Uint8Array(flowSize * flowSize * 4);
  for (let iy = 0; iy < flowSize; iy++) {
    const v = iy / (flowSize - 1);
    for (let ix = 0; ix < flowSize; ix++) {
      const u = ix / (flowSize - 1);
      // جریان اصلی رو به پایین همراه با انحراف نرم اطراف دو صخرهٔ میانی
      let vx = (periodicNoise(u, v, 4, 11) - 0.5) * 0.24;
      let vy = -0.82 - 0.16 * periodicNoise(u, v, 3, 23);
      const dx1 = u - 0.36;
      const dy1 = v - 0.48;
      const d1 = dx1 * dx1 * 18 + dy1 * dy1 * 26;
      if (d1 < 1.2) {
        const push = (1.2 - d1) * 0.58;
        vx += (dx1 >= 0 ? 1 : -1) * push;
        vy -= push * 0.18;
      }
      const dx2 = u - 0.69;
      const dy2 = v - 0.3;
      const d2 = dx2 * dx2 * 22 + dy2 * dy2 * 30;
      if (d2 < 1.0) {
        const push = (1.0 - d2) * 0.45;
        vx += (dx2 >= 0 ? 1 : -1) * push;
      }
      const len = Math.hypot(vx, vy) || 1;
      const idx = (iy * flowSize + ix) * 4;
      flowData[idx] = Math.round(((vx / len) * 0.5 + 0.5) * 255);
      flowData[idx + 1] = Math.round(((vy / len) * 0.5 + 0.5) * 255);
      flowData[idx + 2] = 128;
      flowData[idx + 3] = 255;
    }
  }
  const flowMap = configureDataTex(new THREE.DataTexture(flowData, flowSize, flowSize, THREE.RGBAFormat));

  const foamSize = 128;
  const foamData = new Uint8Array(foamSize * foamSize * 4);
  for (let iy = 0; iy < foamSize; iy++) {
    const v = iy / foamSize;
    for (let ix = 0; ix < foamSize; ix++) {
      const u = ix / foamSize;
      const streak = periodicNoise(u, v * 0.5, 8, 5) * 0.62 + periodicNoise(u, v, 16, 17) * 0.38;
      const froth = periodicNoise(u, v, 12, 31) * 0.55 + periodicNoise(u, v, 24, 43) * 0.45;
      const ripple = periodicNoise(u, v, 10, 59);
      const idx = (iy * foamSize + ix) * 4;
      foamData[idx] = Math.round(Math.min(1, streak) * 255);
      foamData[idx + 1] = Math.round(Math.min(1, froth) * 255);
      foamData[idx + 2] = Math.round(Math.min(1, ripple) * 255);
      foamData[idx + 3] = 255;
    }
  }
  const foamRippleMap = configureDataTex(new THREE.DataTexture(foamData, foamSize, foamSize, THREE.RGBAFormat));

  const poolSize = 128;
  const poolData = new Uint8Array(poolSize * poolSize * 4);
  for (let iy = 0; iy < poolSize; iy++) {
    const v = iy / poolSize;
    for (let ix = 0; ix < poolSize; ix++) {
      const u = ix / poolSize;
      const n1 = periodicNoise(u, v, 6, 71);
      const n2 = periodicNoise(u, v, 14, 83);
      const idx = (iy * poolSize + ix) * 4;
      poolData[idx] = Math.round((n1 * 0.6 + n2 * 0.4) * 255);
      poolData[idx + 1] = Math.round((n2 * 0.7 + n1 * 0.3) * 255);
      poolData[idx + 2] = Math.round(n1 * 255);
      poolData[idx + 3] = 255;
    }
  }
  const poolRippleMap = configureDataTex(new THREE.DataTexture(poolData, poolSize, poolSize, THREE.RGBAFormat));

  cachedBundle = { flowMap, foamRippleMap, poolRippleMap };
  return cachedBundle;
}

/** تعیین سطح رندر آبشار و مه بر اساس `Quality`، `isSoftwareGl` و `GpuBudgetTier` */
export function resolveWaterfallRenderOptions(
  quality: Quality,
  isSoftwareGl: boolean,
  tier: GpuBudgetTier = 0,
): WaterfallRenderOptions {
  const highGpu = quality === "high" && !isSoftwareGl && tier < 2;
  return {
    dualPhase: highGpu,
    foamIntensity: highGpu ? 1.0 : 0.72,
    mistCount: !highGpu ? 14 : tier === 0 ? 44 : 28,
    softDepthFade: highGpu,
  };
}

/** محاسبهٔ وزن‌های موج مثلثی `Dual-Phase` روی CPU برای تست واحد پیوستگی جریان */
export function evaluateDualPhaseWeights(time: number, speed = 0.42): {
  phase0: number;
  phase1: number;
  blend: number;
  weightSum: number;
} {
  const f = (n: number) => n - Math.floor(n);
  const phase0 = f(time * speed);
  const phase1 = f(time * speed + 0.5);
  const blend = Math.abs(phase0 * 2.0 - 1.0);
  return { phase0, phase1, blend, weightSum: (1 - blend) + blend };
}
