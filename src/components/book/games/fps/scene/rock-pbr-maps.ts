/**
 * rock-pbr-maps.ts — تولید رویه‌ای بافت‌های بی‌درز صخره (`heightMap`، `normalMap` و `detailAlbedoMap`)
 * بدون هیچ وابستگی به فایل خارجی برای نگاشت Triplanar و Displacement (`FPS v14 Phase 1`).
 * - `heightMap` و `normalMap`: خطی (`NoColorSpace`)
 * - `detailAlbedoMap`: رنگی خنثی (`SRGBColorSpace`) برای حفظ رنگ‌بندی اختصاصی هر بایوم هنگام ضرب با `vertexColors`
 */

import * as THREE from "three";
import { makeDataTexture } from "./pbr-noise";

export const ROCK_MAP_SIZE = 128;

export interface RockPbrMapBundle {
  heightMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  detailAlbedoMap: THREE.DataTexture;
}

let _cachedRockBundle: RockPbrMapBundle | null = null;

/** نویز متناوب بی‌درز روی توری `period` تا هنگام تکرار بافت هیچ درز UV ایجاد نشود */
function periodicHash(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function periodicValueNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const a = periodicHash(ix, iy, freq, seed);
  const b = periodicHash(ix + 1, iy, freq, seed);
  const c = periodicHash(ix, iy + 1, freq, seed);
  const d = periodicHash(ix + 1, iy + 1, freq, seed);

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** میدان ارتفاع سنگی چنداکتاو با لایه‌بندی افقی (Strata) و شکاف‌های خط‌الراسی بی‌درز */
export function sampleSeamlessRockHeight(u: number, v: number): number {
  const n1 = 1 - Math.abs(periodicValueNoise(u, v, 4, 11) * 2 - 1);
  const n2 = 1 - Math.abs(periodicValueNoise(u, v, 8, 29) * 2 - 1);
  const n3 = periodicValueNoise(u, v, 16, 47);
  const n4 = periodicValueNoise(u, v, 32, 71);
  const strata = 0.5 + 0.5 * Math.sin((v * 6.0 + n1 * 0.42) * Math.PI * 2);
  const h = n1 * n1 * 0.34 + n2 * 0.26 + n3 * 0.18 + n4 * 0.08 + strata * 0.14;
  return Math.max(0, Math.min(1, h));
}

function sampleField(field: Float32Array, size: number, x: number, y: number): number {
  const wx = ((x % size) + size) % size;
  const wy = ((y % size) + size) % size;
  return field[wy * size + wx]!;
}

/** ساخت و کش‌کردن باندل بافت‌های رویه‌ای صخره (یک‌بار برای کل بازی) */
export function buildRockPbrMaps(): RockPbrMapBundle {
  if (_cachedRockBundle) return _cachedRockBundle;

  const size = ROCK_MAP_SIZE;
  const field = new Float32Array(size * size);
  const heightBytes = new Uint8Array(size * size * 4);
  const normalBytes = new Uint8Array(size * size * 4);
  const albedoBytes = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      field[y * size + x] = sampleSeamlessRockHeight(u, v);
    }
  }

  const normalStrength = 3.2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const h = sampleField(field, size, x, y);
      const hByte = Math.round(h * 255);
      heightBytes[idx] = hByte;
      heightBytes[idx + 1] = hByte;
      heightBytes[idx + 2] = hByte;
      heightBytes[idx + 3] = 255;

      // مشتق مرکزی (Sobel سبک) روی بافت بی‌درز برای تولید Normal Map دقیق
      const dx = (sampleField(field, size, x + 1, y) - sampleField(field, size, x - 1, y)) * normalStrength;
      const dy = (sampleField(field, size, x, y + 1) - sampleField(field, size, x, y - 1)) * normalStrength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      normalBytes[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 3] = 255;

      // جزئیات درخشندگی خنثی صخره (۰.۶۶ تا ۱.۰۰) تا رنگ بایوم و Vertex Colors حفظ شود
      const grain = (periodicHash(x, y, size, 97) - 0.5) * 18;
      const lum = Math.max(150, Math.min(255, Math.round(168 + h * 84 + grain)));
      albedoBytes[idx] = lum;
      albedoBytes[idx + 1] = Math.max(148, Math.min(255, lum - 2));
      albedoBytes[idx + 2] = Math.max(145, Math.min(255, lum - 4));
      albedoBytes[idx + 3] = 255;
    }
  }

  _cachedRockBundle = {
    heightMap: makeDataTexture(heightBytes, size, false, 1, 1),
    normalMap: makeDataTexture(normalBytes, size, false, 1, 1),
    detailAlbedoMap: makeDataTexture(albedoBytes, size, true, 1, 1),
  };
  return _cachedRockBundle;
}
