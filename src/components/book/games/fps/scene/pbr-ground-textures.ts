/**
 * pbr-ground-textures.ts — تولید کش‌شدهٔ بافت‌های رویه‌ای PBR زمین بایوم‌های ۸ گانه
 * (`Albedo Map` در `SRGBColorSpace` + `Bump Map` در `NoColorSpace`) همراه با آزادسازی ایمن کش (`FPS v15 Phase 0`).
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";
import { hash2D, hexToRgb, makeDataTexture } from "./pbr-noise";

export interface PbrSurfaceBundle {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
  bumpScale: number;
  roughness: number;
  metalness: number;
}

const _groundCache = new Map<string, PbrSurfaceBundle>();

/** تولید بافت PBR زمین اختصاصی هر بایوم (چمنزار آفتابی گل‌دار آلپ، سنگ‌فرش درزدار، یخ بلوری، یا پنل صنعتی) */
export function buildGroundPbrTextures(spec: MapSpec): PbrSurfaceBundle {
  const cached = _groundCache.get(spec.id);
  if (cached) return cached;

  const size = 128;
  const albedo = new Uint8Array(size * size * 4);
  const bump = new Uint8Array(size * size * 4);
  const [rA, gA, bA] = hexToRgb(spec.groundA);
  const [rB, gB, bB] = hexToRgb(spec.groundB);
  const [rG, gG, bG] = hexToRgb(spec.gridColor);
  const isMeadow = spec.id === "range";
  const isTech = spec.id === "cyber" || spec.id === "orbital" || spec.id === "nexus";
  const tileSize = isTech ? 32 : 16;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      let r: number;
      let g: number;
      let b: number;
      let hVal: number;

      if (isMeadow) {
        const patch = Math.sin(x * 0.098) * Math.cos(y * 0.098) * 0.5 + 0.5;
        const blade = (hash2D(x, y >> 1, 13) - 0.5) * 20;
        const micro = (hash2D(x, y, 5) - 0.5) * 12;
        const mix = 0.25 + patch * 0.5;
        r = rA * (1 - mix) + rB * mix + blade * 0.6 + micro;
        g = gA * (1 - mix) + gB * mix + blade + micro;
        b = bA * (1 - mix) + bB * mix + micro * 0.6;
        hVal = 152 + blade * 1.8 + micro;
        // لکه‌های ظریف گل‌های زرد و کرم چمنزار آلپ
        const fx = Math.floor(x / 8);
        const fy = Math.floor(y / 8);
        if (hash2D(fx, fy, 41) > 0.87 && (x % 8 === 3 || x % 8 === 4) && (y % 8 === 3 || y % 8 === 4)) {
          const isCream = hash2D(fx, fy, 53) > 0.52;
          r = isCream ? 255 : 250;
          g = isCream ? 248 : 216;
          b = isCream ? 196 : 64;
          hVal = 224;
        }
      } else {
        const tx = Math.floor(x / tileSize);
        const ty = Math.floor(y / tileSize);
        const staggerX = (ty % 2) * (tileSize >> 1);
        const lx = (x + staggerX) % tileSize;
        const ly = y % tileSize;
        const isJoint = lx <= 1 || ly <= 1;
        const isSubGroove = isTech && (lx === tileSize >> 1 || ly === tileSize >> 1);
        const tileTone = hash2D(tx, ty, 11) * 0.35;
        const grain = (hash2D(x, y, 3) - 0.5) * 18;

        const mix = 0.25 + tileTone;
        r = rA * (1 - mix) + rB * mix + grain;
        g = gA * (1 - mix) + gB * mix + grain;
        b = bA * (1 - mix) + bB * mix + grain;
        hVal = 165 + grain * 1.4;

        if (isJoint) {
          r = r * 0.52 + rG * 0.22;
          g = g * 0.52 + gG * 0.22;
          b = b * 0.52 + bG * 0.22;
          hVal = 42;
        } else if (isSubGroove) {
          r = r * 0.78 + rG * 0.22;
          g = g * 0.78 + gG * 0.22;
          b = b * 0.78 + bG * 0.22;
          hVal = 95;
        }
      }

      albedo[idx] = Math.max(0, Math.min(255, r));
      albedo[idx + 1] = Math.max(0, Math.min(255, g));
      albedo[idx + 2] = Math.max(0, Math.min(255, b));
      albedo[idx + 3] = 255;

      const bh = Math.max(0, Math.min(255, hVal));
      bump[idx] = bh;
      bump[idx + 1] = bh;
      bump[idx + 2] = bh;
      bump[idx + 3] = 255;
    }
  }

  const repeat = isMeadow ? 22 : 26;
  const bundle: PbrSurfaceBundle = {
    map: makeDataTexture(albedo, size, true, repeat, repeat),
    bumpMap: makeDataTexture(bump, size, false, repeat, repeat),
    bumpScale: isMeadow ? 0.038 : isTech ? 0.035 : 0.055,
    roughness: isMeadow ? 0.88 : spec.id === "snow" ? 0.62 : isTech ? 0.48 : 0.84,
    metalness: isMeadow ? 0.02 : isTech ? 0.42 : 0.08,
  };
  _groundCache.set(spec.id, bundle);
  return bundle;
}

/** آزادسازی کامل کش بافت‌های زمین و برگرداندن تعداد باندل‌های پاک‌شده */
export function disposeGroundPbrTextures(): number {
  const count = _groundCache.size;
  for (const bundle of _groundCache.values()) {
    bundle.map.dispose();
    bundle.bumpMap.dispose();
  }
  _groundCache.clear();
  return count;
}
