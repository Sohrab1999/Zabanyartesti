/**
 * foliage-textures.ts — اطلس‌های رویه‌ای دارای کانال Alpha برای کارت‌های برگ (`alphaTest: 0.45`, `DoubleSide`)
 * بدون نیاز به `transparent: true` یا فایل تصویر خارجی (`FPS v14 Phase 2 · Item 2`).
 * استفاده از `DataTexture` در `SRGBColorSpace` سازگاری کامل با WebGL2 و تست‌های Node را تضمین می‌کند.
 */

import * as THREE from "three";
import { hash2D } from "./pbr-noise";

export interface FoliageTextureBundle {
  pineNeedleMap: THREE.DataTexture;
  broadleafMap: THREE.DataTexture;
  grassBladeMap: THREE.DataTexture;
}

let _cachedFoliageTextures: FoliageTextureBundle | null = null;

function finalizeAlphaTex(
  data: Uint8Array,
  width: number,
  height: number,
  clampY: boolean,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = clampY ? THREE.ClampToEdgeWrapping : THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** بافت کارت سوزن‌های کاج آلپی با انشعاب دوطرفه از ساقهٔ مرکزی */
function createPineNeedleTexture(): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const dx = Math.abs(u - 0.5) * 2.0;
      const taper = Math.max(0.08, (1.0 - v * 0.72) * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.85 + 0.2));
      const ribWave = 0.5 + 0.5 * Math.sin((v * 20.0 - dx * 7.5) * Math.PI);
      const jitter = (hash2D(x, y, 31) - 0.5) * 0.14;
      const inNeedle = dx < 0.08 || (dx < taper * (0.58 + ribWave * 0.42) + jitter && v > 0.04 && v < 0.96);
      const shade = 0.68 + v * 0.34 - dx * 0.18 + ribWave * 0.12;
      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(44 * shade)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(126 * shade)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(58 * shade)));
      data[idx + 3] = inNeedle ? 255 : 0;
    }
  }
  return finalizeAlphaTex(data, size, size, true);
}

/** بافت خوشهٔ برگ‌های پهن‌برگ با همپوشانی ارگانیک و سایه‌روشن داخلی */
function createBroadleafTexture(): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  const lobes: ReadonlyArray<[number, number, number, number]> = [
    [0.5, 0.52, 0.24, 0.27],
    [0.3, 0.46, 0.2, 0.22],
    [0.7, 0.48, 0.2, 0.22],
    [0.36, 0.72, 0.18, 0.2],
    [0.64, 0.7, 0.18, 0.2],
    [0.5, 0.26, 0.19, 0.2],
    [0.24, 0.62, 0.14, 0.16],
    [0.76, 0.62, 0.14, 0.16],
  ];

  for (let y = 0; y < size; y++) {
    const v = y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      let inside = false;
      let coreDepth = 0;
      for (const [cx, cy, rx, ry] of lobes) {
        const d = Math.hypot((u - cx) / rx, (v - cy) / ry);
        if (d <= 1.0) {
          inside = true;
          coreDepth = Math.max(coreDepth, 1.0 - d);
        }
      }
      const noise = (hash2D(x, y, 59) - 0.5) * 0.12;
      const shade = 0.72 + v * 0.28 + coreDepth * 0.16 + noise;
      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(118 * shade)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(178 * shade)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(62 * shade)));
      data[idx + 3] = inside ? 255 : 0;
    }
  }
  return finalizeAlphaTex(data, size, size, true);
}

/** بافت خوشهٔ تیغه‌های باریک چمنزار با نوک‌های تیز و پایهٔ متراکم */
function createGrassBladeTexture(): THREE.DataTexture {
  const width = 32;
  const height = 64;
  const data = new Uint8Array(width * height * 4);
  const blades: ReadonlyArray<[number, number, number, number]> = [
    [0.14, 0.08, 0.78, -0.09],
    [0.32, 0.09, 0.94, 0.04],
    [0.5, 0.1, 1.0, -0.05],
    [0.68, 0.09, 0.88, 0.08],
    [0.86, 0.08, 0.72, 0.1],
  ];

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      let hit = false;
      for (const [baseX, halfW, bladeH, bend] of blades) {
        if (v > bladeH) continue;
        const frac = v / bladeH;
        const centerX = baseX + bend * frac * frac;
        const curHalfW = halfW * (1.0 - frac * 0.92);
        if (Math.abs(u - centerX) <= curHalfW) {
          hit = true;
          break;
        }
      }
      const shade = 0.56 + v * 0.52 + (hash2D(x, y, 73) - 0.5) * 0.08;
      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(96 * shade)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(168 * shade)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(52 * shade)));
      data[idx + 3] = hit ? 255 : 0;
    }
  }
  return finalizeAlphaTex(data, width, height, true);
}

/** تولید و کش‌کردن باندل بافت‌های رویه‌ای پوشش گیاهی (یک‌بار برای کل بازی) */
export function buildFoliageTextures(): FoliageTextureBundle {
  if (_cachedFoliageTextures) return _cachedFoliageTextures;
  _cachedFoliageTextures = {
    pineNeedleMap: createPineNeedleTexture(),
    broadleafMap: createBroadleafTexture(),
    grassBladeMap: createGrassBladeTexture(),
  };
  return _cachedFoliageTextures;
}
