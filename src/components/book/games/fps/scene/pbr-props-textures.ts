/**
 * pbr-props-textures.ts — تولید کش‌شدهٔ بافت‌های رویه‌ای PBR برای دیوارها/سکوها،
 * جعبه‌های نظامی و نوار هشدار صنعتی همراه با آزادسازی ایمن کش (`FPS v15 Phase 0`).
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";
import { hash2D, makeDataTexture } from "./pbr-noise";
import type { PbrSurfaceBundle } from "./pbr-ground-textures";

const _wallCache = new Map<string, PbrSurfaceBundle>();
let _crateBundle: PbrSurfaceBundle | null = null;
let _hazardStripeTex: THREE.DataTexture | null = null;

/** تولید بافت PBR دیوارها، سکوها و پنل‌های فولادی پرچ‌دار سقف قطار (`range`) */
export function buildWallPbrTextures(spec: MapSpec): PbrSurfaceBundle {
  const cached = _wallCache.get(spec.id);
  if (cached) return cached;

  const size = 128;
  const albedo = new Uint8Array(size * size * 4);
  const bump = new Uint8Array(size * size * 4);
  const isTrain = spec.id === "range";
  const isTech = spec.id === "cyber" || spec.id === "orbital" || spec.id === "nexus";

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      let v: number;
      let hVal: number;

      if (isTrain) {
        const px = x % 32;
        const py = y % 32;
        const isSeam = px <= 1 || py <= 1;
        const isBevel = !isSeam && (px === 2 || py === 2);
        const isRivet = (px === 5 || px === 27) && (py === 5 || py === 27);
        const panelShade = (hash2D(x >> 5, y >> 5, 17) - 0.5) * 14;
        const brushed = (hash2D(x >> 1, y, 23) - 0.5) * 8;
        v = 234 + panelShade + brushed;
        hVal = 172 + brushed;
        if (isSeam) {
          v = 112;
          hVal = 36;
        } else if (isBevel) {
          v = 248;
          hVal = 205;
        } else if (isRivet) {
          v = 255;
          hVal = 245;
        }
      } else {
        const row = Math.floor(y / 16);
        const col = Math.floor((x + (row % 2) * 16) / 32);
        const ly = y % 16;
        const lx = (x + (row % 2) * 16) % 32;
        const isSeam = ly === 0 || lx === 0;
        const isRivet = isTech && (ly === 3 || ly === 13) && (lx === 4 || lx === 28);
        const blockShade = (hash2D(col, row, 7) - 0.5) * 22;
        const grain = (hash2D(x, y, 19) - 0.5) * 16;

        v = 224 + blockShade + grain;
        hVal = 160 + grain * 1.5;
        if (isSeam) {
          v = 138;
          hVal = 38;
        } else if (isRivet) {
          v = 248;
          hVal = 235;
        } else if (y < 6 || y > size - 6) {
          v = 185;
          hVal = 115;
        }
      }

      const c = Math.max(80, Math.min(255, v));
      albedo[idx] = c;
      albedo[idx + 1] = c;
      albedo[idx + 2] = c;
      albedo[idx + 3] = 255;
      const bh = Math.max(0, Math.min(255, hVal));
      bump[idx] = bh;
      bump[idx + 1] = bh;
      bump[idx + 2] = bh;
      bump[idx + 3] = 255;
    }
  }

  const bundle: PbrSurfaceBundle = {
    map: makeDataTexture(albedo, size, true, 2, 2),
    bumpMap: makeDataTexture(bump, size, false, 2, 2),
    bumpScale: isTrain ? 0.044 : 0.048,
    roughness: isTrain ? 0.34 : isTech ? 0.42 : 0.72,
    metalness: isTrain ? 0.46 : isTech ? 0.55 : 0.22,
  };
  _wallCache.set(spec.id, bundle);
  return bundle;
}

/** تولید بافت نوار هشدار مورب زرد-مشکی صنعتی برای لبه‌های واگن و سکوهای قطار آلپ */
export function buildHazardStripeTexture(): THREE.DataTexture {
  if (_hazardStripeTex) return _hazardStripeTex;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const band = ((x + y) >> 3) % 2 === 0;
      data[idx] = band ? 246 : 24;
      data[idx + 1] = band ? 198 : 34;
      data[idx + 2] = band ? 26 : 48;
      data[idx + 3] = 255;
    }
  }
  _hazardStripeTex = makeDataTexture(data, size, true, 3, 1);
  return _hazardStripeTex;
}

/** تولید بافت PBR جعبه‌های تدارکات نظامی/صنعتی با چارچوب فولادی و ضربدر تقویتی */
export function buildCratePbrTextures(): PbrSurfaceBundle {
  if (_crateBundle) return _crateBundle;
  const size = 64;
  const albedo = new Uint8Array(size * size * 4);
  const bump = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const border = x < 6 || x >= size - 6 || y < 6 || y >= size - 6;
      const diag = Math.abs(x - y) <= 3 || Math.abs(x - (size - 1 - y)) <= 3;
      const grain = (hash2D(x, y, 29) - 0.5) * 14;
      const isFrame = border || diag;
      const r = isFrame ? 72 + grain : 178 + grain;
      const g = isFrame ? 82 + grain : 112 + grain;
      const b = isFrame ? 96 + grain : 48 + grain;
      const hVal = isFrame ? 215 : 110 + (y % 8 === 0 ? -35 : grain);
      albedo[idx] = Math.max(0, Math.min(255, r));
      albedo[idx + 1] = Math.max(0, Math.min(255, g));
      albedo[idx + 2] = Math.max(0, Math.min(255, b));
      albedo[idx + 3] = 255;
      bump[idx] = hVal;
      bump[idx + 1] = hVal;
      bump[idx + 2] = hVal;
      bump[idx + 3] = 255;
    }
  }
  _crateBundle = {
    map: makeDataTexture(albedo, size, true, 1, 1),
    bumpMap: makeDataTexture(bump, size, false, 1, 1),
    bumpScale: 0.05,
    roughness: 0.52,
    metalness: 0.48,
  };
  return _crateBundle;
}

/** آزادسازی کامل کش بافت‌های دیوار، جعبه و نوار هشدار */
export function disposePropsPbrTextures(): number {
  let count = _wallCache.size;
  for (const bundle of _wallCache.values()) {
    bundle.map.dispose();
    bundle.bumpMap.dispose();
  }
  _wallCache.clear();
  if (_crateBundle) {
    _crateBundle.map.dispose();
    _crateBundle.bumpMap.dispose();
    _crateBundle = null;
    count += 1;
  }
  if (_hazardStripeTex) {
    _hazardStripeTex.dispose();
    _hazardStripeTex = null;
    count += 1;
  }
  return count;
}
