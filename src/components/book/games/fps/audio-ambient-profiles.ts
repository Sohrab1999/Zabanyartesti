/**
 * audio-ambient-profiles.ts — پروفایل‌های صوتی محیطی و ریاضیات افت فاصلهٔ معکوس (`FPS v15 Phase 4`).
 * ماژول خالص بدون وابستگی به `AudioContext` برای تست‌پذیری قطعی.
 */

import type { MapId } from "./types";

export const WATERFALL_AUDIO_POS: Readonly<[number, number, number]> = [36, 4, -66];

export interface AmbientProfile {
  kind: "range" | "wind" | "none";
  baseGain: number;
  filterFreq: number;
  filterQ: number;
  waterfallGain: number;
  railGain: number;
}

/** محاسبهٔ خالص افت صدای فاصله‌ای معکوس در بازهٔ `[0, 1]` */
export function computeDistanceAttenuation(
  srcX: number,
  srcZ: number,
  listenerX: number,
  listenerZ: number,
  refDist = 14,
  maxDist = 90,
): number {
  const dist = Math.hypot(srcX - listenerX, srcZ - listenerZ);
  if (!Number.isFinite(dist) || dist <= refDist) return 1;
  if (dist >= maxDist) return 0;
  const inv = refDist / (refDist + (dist - refDist) * 1.15);
  const fadeOut = 1 - (dist - refDist) / Math.max(1, maxDist - refDist);
  return Math.max(0, Math.min(1, inv * fadeOut));
}

/** انتخاب پروفایل صوتی محیط بر اساس شناسهٔ نقشه */
export function resolveAmbientProfileForMap(mapId: MapId): AmbientProfile {
  if (mapId === "range") {
    return { kind: "range", baseGain: 0.04, filterFreq: 520, filterQ: 0.7, waterfallGain: 0.11, railGain: 0.028 };
  }
  if (mapId === "snow") {
    return { kind: "wind", baseGain: 0.068, filterFreq: 420, filterQ: 2.1, waterfallGain: 0, railGain: 0 };
  }
  if (mapId === "dust") {
    return { kind: "wind", baseGain: 0.056, filterFreq: 310, filterQ: 1.6, waterfallGain: 0, railGain: 0 };
  }
  return { kind: "none", baseGain: 0, filterFreq: 400, filterQ: 1, waterfallGain: 0, railGain: 0 };
}
