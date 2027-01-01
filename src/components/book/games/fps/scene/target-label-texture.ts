/**
 * target-label-texture.ts — لایهٔ تولید، استخر Canvas2D، کش LRU و پیش‌گرمایش بافت تابلوهای واژه (`V6-OPT-4`)
 * تفکیک‌شده از `scene/targets.tsx` برای رعایت اصل تک‌مسئولیتی (SRP) و سقف حجم کد (≤200 خط).
 */

import * as THREE from "three";
import type { FpsQuestion, Mode } from "../types";

export interface TargetChainBadge {
  num: number;
  state: "done" | "next" | "wait";
}

export interface LabelTextureStats {
  cacheSize: number;
  poolSize: number;
  textureBuildCount: number;
  canvasCreateCount: number;
}

const LABEL_CACHE_MAX = 64;
const CANVAS_POOL_MAX = 16;
const labelTextureCache = new Map<string, THREE.CanvasTexture>();
const canvasPool: HTMLCanvasElement[] = [];

let cachedMaxAnisotropy = 4;
let textureBuildCount = 0;
let canvasCreateCount = 0;

/** ساخت Canvas یا بازیافت از استخر (`V6-OPT-4.2`) با پشتیبانی از محیط تست Node */
function acquireLabelCanvas(): HTMLCanvasElement {
  const pooled = canvasPool.pop();
  if (pooled) return pooled;
  canvasCreateCount += 1;
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    return c;
  }
  const noop = () => {};
  const fakeCtx = {
    createLinearGradient: () => ({ addColorStop: noop }),
    beginPath: noop, roundRect: noop, fill: noop, stroke: noop,
    save: noop, restore: noop, arc: noop, fillText: noop, clearRect: noop,
    fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "center", textBaseline: "middle",
  };
  return { width: 512, height: 256, getContext: () => fakeCtx } as unknown as HTMLCanvasElement;
}

function recycleCanvas(tex: THREE.CanvasTexture | undefined): void {
  if (!tex) return;
  const img = tex.image as HTMLCanvasElement | undefined;
  tex.dispose();
  if (img && canvasPool.length < CANVAS_POOL_MAX) canvasPool.push(img);
}

export function setLabelMaxAnisotropy(anisotropy: number): void {
  cachedMaxAnisotropy = Math.max(1, Math.min(8, anisotropy));
}

export function getLabelTextureStats(): LabelTextureStats {
  return {
    cacheSize: labelTextureCache.size,
    poolSize: canvasPool.length,
    textureBuildCount,
    canvasCreateCount,
  };
}

export function clearLabelTextureCache(resetCounters = false): void {
  for (const tex of labelTextureCache.values()) recycleCanvas(tex);
  labelTextureCache.clear();
  if (resetCounters) {
    canvasPool.length = 0;
    textureBuildCount = 0;
    canvasCreateCount = 0;
  }
}

/** `V6-OPT-4.1`: کلید کش مستقل از `aimed` تا حرکت رتیکل روی هدف هرگز بافت جدید نسازد */
export function makeLabelCacheKey(
  text: string,
  subText: string | undefined,
  golden = false,
  chainBadge?: TargetChainBadge,
): string {
  return `${text}|${subText ?? ""}|${golden ? "G" : "N"}|${chainBadge ? `${chainBadge.num}:${chainBadge.state}` : ""}`;
}

export function makeLabelTexture(
  text: string,
  subText: string | undefined,
  _aimed = false,
  golden = false,
  chainBadge?: TargetChainBadge,
): THREE.CanvasTexture {
  const key = makeLabelCacheKey(text, subText, golden, chainBadge);
  const hit = labelTextureCache.get(key);
  if (hit) {
    labelTextureCache.delete(key);
    labelTextureCache.set(key, hit);
    return hit;
  }

  textureBuildCount += 1;
  const canvas = acquireLabelCanvas();
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect?.(0, 0, 512, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (golden) {
    grad.addColorStop(0, "#92400e");
    grad.addColorStop(0.5, "#b45309");
    grad.addColorStop(1, "#451a03");
  } else if (chainBadge?.state === "done") {
    grad.addColorStop(0, "#064e3b");
    grad.addColorStop(1, "#022c22");
  } else if (chainBadge?.state === "next") {
    grad.addColorStop(0, "#103966");
    grad.addColorStop(1, "#092140");
  } else {
    grad.addColorStop(0, "#142645");
    grad.addColorStop(1, "#0a162b");
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 236, 32);
  ctx.fill();

  ctx.strokeStyle = golden ? "#fde047" : chainBadge?.state === "done" ? "#10b981" : chainBadge?.state === "next" ? "#f26f1d" : "#2ef2ff";
  ctx.lineWidth = golden ? 12 : chainBadge?.state === "next" ? 10 : 8;
  ctx.stroke();

  if (chainBadge) {
    ctx.save();
    ctx.fillStyle = chainBadge.state === "done" ? "#10b981" : chainBadge.state === "next" ? "#22d3ee" : "#334155";
    ctx.beginPath();
    ctx.arc(58, 56, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = chainBadge.state === "wait" ? "#cbd5e1" : "#020617";
    ctx.font = "900 32px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(chainBadge.state === "done" ? "✓" : String(chainBadge.num), 58, 57);
    ctx.restore();
  }

  ctx.fillStyle = golden ? "#fef9c3" : chainBadge?.state === "done" ? "#6ee7b7" : "#f8fafc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const len = text.length;
  const fontSize = len > 26 ? 30 : len > 18 ? 38 : len > 12 ? 48 : 60;
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;

  if (len > 22 && text.includes(" ")) {
    const words = text.split(" ");
    const mid = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, mid).join(" "), 256, subText ? 86 : 104, 460);
    ctx.fillText(words.slice(mid).join(" "), 256, subText ? 132 : 156, 460);
  } else {
    ctx.fillText(text, 256, subText ? 104 : 128, 460);
  }

  if (subText) {
    ctx.fillStyle = golden ? "#fde68a" : "#cbd5e1";
    ctx.font = "700 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(subText, 256, 192, 460);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = cachedMaxAnisotropy;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  if (labelTextureCache.size >= LABEL_CACHE_MAX) {
    const oldestKey = labelTextureCache.keys().next().value;
    if (oldestKey !== undefined) {
      recycleCanvas(labelTextureCache.get(oldestKey));
      labelTextureCache.delete(oldestKey);
    }
  }
  labelTextureCache.set(key, tex);
  return tex;
}

/** `V6-OPT-4.3`: پیش‌گرمایش بافت‌های ۴ گزینهٔ سؤال بعدی برای حذف کامل افت فریم در تعویض سؤال */
export function prewarmQuestionTextures(q: FpsQuestion | undefined, mode?: Mode): number {
  if (!q || !Array.isArray(q.options)) return 0;
  const isSeq = (mode === "sentence-chain" && Array.isArray(q.chainTokens)) || (mode === "spelling-sniper" && Array.isArray(q.spellChunks));
  for (let i = 0; i < q.options.length; i++) {
    makeLabelTexture(q.options[i]!, isSeq ? `گام ${i + 1}` : `کلید ${i + 1}`, false, false, isSeq ? { num: i + 1, state: i === 0 ? "next" : "wait" } : undefined);
  }
  return q.options.length;
}
