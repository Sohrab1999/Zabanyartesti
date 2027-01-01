import type { Reading } from "@/data/types";
import { splitParagraphIntoSentences } from "@/lib/speaking-audio-utils";

export type ShadowingPhase = "pick" | "practice" | "done";
export type ShadowingChunkMode = "sentence" | "paragraph";
export type ShadowingAction = "listen" | "record" | "type" | "navigate";

export interface ShadowingUnit {
  id: string;
  paragraphIdx: number;
  en: string;
  fa: string;
}

export interface ShadowingScopedState {
  bookId: string | null;
  phase: ShadowingPhase;
  reading: Reading | null;
  chunkMode: ShadowingChunkMode;
  idx: number;
  scores: Record<number, number | undefined>;
  heard: string | null;
  fallbackMessage: string | null;
  practiced: boolean[];
  typingMode: boolean;
  typedInput: string;
}

export const EMPTY_SHADOWING_SCORES: Record<number, number | undefined> = {};
export const EMPTY_SHADOWING_PRACTICED: boolean[] = [];

export function emptyShadowingState(bookId: string | null): ShadowingScopedState {
  return {
    bookId, phase: "pick", reading: null, chunkMode: "sentence", idx: 0,
    scores: EMPTY_SHADOWING_SCORES, heard: null, fallbackMessage: null,
    practiced: EMPTY_SHADOWING_PRACTICED, typingMode: false, typedInput: "",
  };
}

/**
 * تبدیل متن خوانش به واحدهای تمرین سایه‌خوانی:
 * - حالت «sentence» (پیشنهادی): شکستن پاراگراف‌ها به جملات قابل تکرار بدون قطع ضبط
 * - حالت «paragraph»: پاراگراف کامل مطابق ساختار اصلی متن
 */
export function buildShadowingUnits(
  reading: Reading | null,
  mode: ShadowingChunkMode,
): ShadowingUnit[] {
  if (!reading) return [];
  if (mode === "paragraph") {
    return reading.paragraphs.map((p, pi) => ({
      id: `${reading.id}-p${pi}`, paragraphIdx: pi, en: p.en, fa: p.fa,
    }));
  }
  const units: ShadowingUnit[] = [];
  reading.paragraphs.forEach((p, pi) => {
    splitParagraphIntoSentences(p.en, p.fa).forEach((chunk, si) => {
      units.push({ id: `${reading.id}-p${pi}-s${si}`, paragraphIdx: pi, en: chunk.en, fa: chunk.fa });
    });
  });
  return units;
}

/** محاسبهٔ میانگین دقت واحدهای نمره‌دار سایه‌خوانی */
export function computeShadowingAverage(
  scores: Record<number, number | undefined>,
): number | null {
  const vals = Object.values(scores).filter((s): s is number => typeof s === "number" && Number.isFinite(s));
  return vals.length === 0 ? null : Math.round(vals.reduce((sum, s) => sum + s, 0) / vals.length);
}

/**
 * قانون خالص ثبت وضعیت «تمرین‌شده»:
 * زدن صرف «بعدی» یا «پایان» (navigate) هرگز نباید امتیاز تمرین تقلبی ثبت کند؛
 * تنها گوش دادن، ضبط گفتار یا ثبت تایپ واحد را تمرین‌شده می‌کند.
 */
export function shouldMarkShadowingPracticed(action: ShadowingAction): boolean {
  return action === "listen" || action === "record" || action === "type";
}

export function applyShadowingScore(
  state: ShadowingScopedState,
  index: number,
  score: number,
  heard: string,
  fallbackMessage: string | null,
  clearTyped = false,
): ShadowingScopedState {
  const nextScores = { ...state.scores, [index]: score };
  const nextPracticed = state.practiced.map((v, k) => (k === index ? true : v));
  return {
    ...state,
    heard,
    fallbackMessage,
    typedInput: clearTyped ? "" : state.typedInput,
    scores: nextScores,
    practiced: nextPracticed,
  };
}

export function clearShadowingUnitResult(state: ShadowingScopedState, index: number): ShadowingScopedState {
  const nextScores = { ...state.scores };
  delete nextScores[index];
  return { ...state, heard: null, fallbackMessage: null, scores: nextScores };
}
