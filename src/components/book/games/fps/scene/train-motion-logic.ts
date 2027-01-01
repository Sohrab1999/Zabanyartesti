/**
 * train-motion-logic.ts — منطق خالص و فوق‌کم‌هزینهٔ حس حرکت زنده در نقشهٔ «قطار آلپ»
 * و رانش ملایم ابرهای آسمان (`FPS v13 Phase 5` — `threejs-shaders` / UV Scroll):
 * - بافت رویه‌ای بالاست و سنگریزهٔ ریل بیرونی با اسکرول UV بدون تغییر هندسه
 * - حرکت چرخه‌ای همگام گروه تراورس‌ها روی گام `2.0m` (فقط یک عمل `position.z` در هر فریم)
 * - رانش نرم ابرهای گنبد آسمان با صفر سربار فیزیک و Zero-GC
 */

import * as THREE from "three";
import { hash2D, makeDataTexture } from "./pbr-noise";

/** گام استاندارد بین دو تراورس چوبی در نقشهٔ قطار آلپ (`train-arena-instancing.ts`) */
export const TRAIN_SLEEPER_PITCH_M = 2.0;

/** سرعت ظاهری حرکت قطار آلپ بر حسب متر بر ثانیه (صرفاً بصری، صفر اثر فیزیکی) */
export const TRAIN_VISUAL_SPEED_MPS = 14.0;

/** سرعت رانش افقی ابرهای گنبد آسمان (`UV/sec`) */
export const CLOUD_DRIFT_SPEED_RANGE = 0.011;
export const CLOUD_DRIFT_SPEED_AMBIENT = 0.0045;

/** موقعیت عرضی دو بستر شنی زیر ریل‌های بیرونی قطار آلپ */
export const TRAIN_BALLAST_XS: ReadonlyArray<number> = [-19.0, 19.0];
export const TRAIN_BALLAST_LENGTH_M = 78;
export const TRAIN_BALLAST_TILE_REPEAT_Y = 39; // 78m / 2.0m = همگام دقیق با گام ۲ متری تراورس

let _ballastTexCache: THREE.DataTexture | null = null;
let _railStreakTexCache: THREE.DataTexture | null = null;

/**
 * بافت رویه‌ای سنگریزه و بالاست راه‌آهن با خطوط حرکت ظریف (`SRGBColorSpace` + `RepeatWrapping`).
 * هر تکرار عمودی دقیقاً معادل `2.0m` (یک گام تراورس) تنظیم شده تا با حرکت تراورس‌ها همگام باشد.
 */
export function buildTrainBallastTexture(): THREE.DataTexture {
  if (_ballastTexCache) return _ballastTexCache;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const pebble = (hash2D(x >> 1, y >> 1, 71) - 0.5) * 34;
      const streak = (hash2D(x, y >> 3, 19) - 0.5) * 18;
      const edgeFade = Math.abs(x - size * 0.5) / (size * 0.5);
      const isDarkBand = y >= 28 && y <= 35;
      const base = isDarkBand ? 94 : 124;
      const tone = base + pebble + streak - edgeFade * 22;
      data[idx] = Math.max(48, Math.min(210, tone + 6));
      data[idx + 1] = Math.max(46, Math.min(205, tone + 2));
      data[idx + 2] = Math.max(44, Math.min(200, tone - 4));
      data[idx + 3] = 255;
    }
  }
  _ballastTexCache = makeDataTexture(data, size, true, 1, TRAIN_BALLAST_TILE_REPEAT_Y);
  return _ballastTexCache;
}

/**
 * بافت رویه‌ای ریل فولادی با درخشش خطی متحرک برای اسکرول UV کم‌هزینه روی ۴ ریل کناری.
 */
export function buildTrainRailStreakTexture(): THREE.DataTexture {
  if (_railStreakTexCache) return _railStreakTexCache;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const sheen = Math.sin((y / size) * Math.PI * 2) * 18 + (hash2D(x >> 2, y, 37) - 0.5) * 14;
      const centerHi = Math.abs(x - size * 0.5) < size * 0.24 ? 26 : 0;
      const v = 148 + sheen + centerHi;
      data[idx] = Math.max(90, Math.min(245, v - 6));
      data[idx + 1] = Math.max(98, Math.min(250, v));
      data[idx + 2] = Math.max(112, Math.min(255, v + 12));
      data[idx + 3] = 255;
    }
  }
  _railStreakTexCache = makeDataTexture(data, size, true, 1, 16);
  return _railStreakTexCache;
}

/**
 * محاسبهٔ جابه‌جایی چرخه‌ای گروه تراورس‌ها در بازهٔ `[0, TRAIN_SLEEPER_PITCH_M)`
 * برای القای حرکت پیوستهٔ قطار به جلو (`-Z` → تراورس‌ها به سمت `+Z` عبور می‌کنند).
 */
export function computeCyclicSleeperOffset(elapsedSec: number, speedMps = TRAIN_VISUAL_SPEED_MPS): number {
  const raw = (elapsedSec * speedMps) % TRAIN_SLEEPER_PITCH_M;
  return raw < 0 ? raw + TRAIN_SLEEPER_PITCH_M : raw;
}

/**
 * به‌روزرسانی فوق‌کم‌هزینهٔ اسکرول UV بالاست و ریل فولادی هماهنگ با سرعت بصری قطار.
 * مقدار خروجی، `offset.y` نرمال‌شده در بازهٔ `[0, 1)` است.
 */
export function stepTrainUvScroll(
  ballastTex: THREE.Texture | null,
  railTex: THREE.Texture | null,
  dt: number,
  speedMps = TRAIN_VISUAL_SPEED_MPS,
): number {
  const tileCyclesPerSec = speedMps / TRAIN_SLEEPER_PITCH_M;
  const deltaV = dt * tileCyclesPerSec;
  if (ballastTex) {
    ballastTex.offset.y = (ballastTex.offset.y + deltaV) % 1;
  }
  if (railTex) {
    railTex.offset.y = (railTex.offset.y + deltaV * 0.45) % 1;
  }
  return ballastTex ? ballastTex.offset.y : 0;
}

/**
 * رانش پیوسته و بسیار سبک ابرهای گنبد آسمان (`SkyDome`) بدون چرخاندن هندسهٔ فریز‌شده.
 */
export function stepCloudUvDrift(
  skyTex: THREE.Texture | null,
  dt: number,
  isMovingTrain: boolean,
): number {
  if (!skyTex) return 0;
  const speed = isMovingTrain ? CLOUD_DRIFT_SPEED_RANGE : CLOUD_DRIFT_SPEED_AMBIENT;
  skyTex.offset.x = (skyTex.offset.x + dt * speed) % 1;
  return skyTex.offset.x;
}

const CLOUD_BANKS: ReadonlyArray<[number, number, number, number]> = [
  [54, 102, 42, 16], [136, 94, 52, 18], [228, 108, 44, 15],
  [316, 96, 56, 19], [412, 104, 48, 17], [478, 92, 38, 14],
  [92, 124, 34, 11], [272, 122, 38, 12], [374, 126, 36, 11],
];

/** تولید بافت گنبد آسمان اتمسفریک با ابرهای نرم و `RepeatWrapping` آمادهٔ رانش افقی */
export function buildSkyDomeCanvasTexture(
  mapId: string,
  skyTop: string,
  skyBot: string,
  fogColor: string,
  hasClouds: boolean,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = hasClouds ? 512 : 64;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, skyTop);
  g.addColorStop(0.48, skyBot);
  g.addColorStop(0.82, fogColor);
  g.addColorStop(1, fogColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, 256);
  if (hasClouds) {
    const tint = mapId === "range" ? "255,255,255" : "255,244,224";
    for (const [cx, cy, rx, ry] of CLOUD_BANKS) {
      const puffs: ReadonlyArray<[number, number, number, number]> = [
        [cx, cy, rx * 0.72, ry * 0.85], [cx - rx * 0.48, cy + ry * 0.2, rx * 0.52, ry * 0.65],
        [cx + rx * 0.48, cy + ry * 0.18, rx * 0.55, ry * 0.68], [cx - rx * 0.16, cy - ry * 0.34, rx * 0.46, ry * 0.72],
        [cx + rx * 0.2, cy - ry * 0.28, rx * 0.42, ry * 0.66],
      ];
      for (const [px, py, prx, pry] of puffs) {
        const cg = ctx.createRadialGradient(px, py - pry * 0.2, prx * 0.12, px, py, prx);
        cg.addColorStop(0, `rgba(${tint},0.94)`); cg.addColorStop(0.62, `rgba(${tint},0.78)`); cg.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

