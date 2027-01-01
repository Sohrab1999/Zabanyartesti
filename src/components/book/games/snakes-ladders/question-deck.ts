/**
 * question-deck — موتور انتخاب سؤال هوشمند (`smartPick`) و پلکان دشواری روی تخته (فاز ۴.۱).
 * خانه‌های ۱–۳۵: آموزشی/متوسط | ۳۶–۷۵: متوسط/استاندارد | ۷۶–۱۰۰ و لحظات حیاتی: استاندارد/کنکوری.
 */

import type { QuizQuestionSeed } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import { isWeakCard, smartPick } from "../kit/smart-pick";
import { shuffle } from "../shared";
import { extractVocabSrsKey } from "./learning-rewards";
import type { BoardDefinition } from "./types";

export type DifficultyBand = "early" | "mid" | "late";
export type SmartPickerFn = <T>(pool: T[], n: number, keyOf: (item: T) => string) => T[];

export interface BandPreference {
  band: DifficultyBand;
  preferred: readonly string[];
  fallback: readonly string[];
}

export interface DrawContext {
  position: number;
  board?: BoardDefinition;
  opponentMaxPos?: number;
}

export interface QuestionDeck {
  source: readonly QuizQuestionSeed[];
  remaining: QuizQuestionSeed[];
  lastText: string | null;
  knownVocabSet?: ReadonlySet<string>;
  picker: SmartPickerFn;
}

export interface DrawnQuestionResult {
  question: QuizQuestionSeed | null;
  band: DifficultyBand;
  usedFallback: boolean;
}

const BAND_PREFS: Record<DifficultyBand, BandPreference> = {
  early: { band: "early", preferred: ["آموزشی", "متوسط"], fallback: ["استاندارد", "کنکوری"] },
  mid: { band: "mid", preferred: ["متوسط", "استاندارد"], fallback: ["آموزشی", "کنکوری"] },
  late: { band: "late", preferred: ["استاندارد", "کنکوری"], fallback: ["متوسط", "آموزشی"] },
};

export function questionPickKey(q: QuizQuestionSeed, knownVocabSet?: ReadonlySet<string>): string {
  return extractVocabSrsKey(q, knownVocabSet) ?? q.text.trim();
}

export function isCriticalBoardMoment(ctx: DrawContext): boolean {
  if (ctx.position >= 76) return true;
  if (ctx.position < 60) return false;
  if ((ctx.opponentMaxPos ?? 0) >= 88) return true;
  if (!ctx.board) return false;
  for (let d = 1; d <= 6; d += 1) {
    const t = ctx.position + d;
    if ((ctx.board.ladders[t] ?? 0) - t >= 18) return true;
    if (ctx.board.snakes[t] !== undefined && t - ctx.board.snakes[t] >= 18) return true;
  }
  return false;
}

export function resolveDifficultyBand(ctx: DrawContext): BandPreference {
  if (ctx.position <= 35) return BAND_PREFS.early;
  if (ctx.position >= 76 || isCriticalBoardMoment(ctx)) return BAND_PREFS.late;
  return BAND_PREFS.mid;
}

function dedupeByText(pool: readonly QuizQuestionSeed[]): QuizQuestionSeed[] {
  const seen = new Set<string>();
  return pool.filter((q) => { const k = q.text.trim(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
}

/** موج نخست (~۷۰٪، اکیداً کمتر از کل کلیدها) با `smartPick` وزن‌دار انتخاب و باقی بدون حذف به انتها افزوده می‌شوند */
function orderWithSmartPick(source: readonly QuizQuestionSeed[], knownVocabSet?: ReadonlySet<string>, picker: SmartPickerFn = smartPick): QuizQuestionSeed[] {
  if (source.length <= 1) return [...source];
  const keyOf = (q: QuizQuestionSeed) => questionPickKey(q, knownVocabSet);
  const uniq = new Set(source.map(keyOf)).size;
  const frontSize = uniq >= 2 ? Math.min(uniq - 1, Math.max(1, Math.ceil(uniq * 0.7))) : 1;
  const prioritized = uniq >= 2 ? picker([...source], frontSize, keyOf) : [];
  const pickedTexts = new Set(prioritized.map((q) => q.text.trim()));
  return [...prioritized, ...shuffle(source.filter((q) => !pickedTexts.has(q.text.trim())))];
}

export function createEmptyQuestionDeck(): QuestionDeck {
  return { source: [], remaining: [], lastText: null, picker: smartPick };
}

export function createQuestionDeck(pool: readonly QuizQuestionSeed[], knownVocabSet?: ReadonlySet<string>, picker: SmartPickerFn = smartPick): QuestionDeck {
  const source = dedupeByText(pool);
  return { source, remaining: orderWithSmartPick(source, knownVocabSet, picker), lastText: null, knownVocabSet, picker };
}

function pickIndexInSet(items: readonly QuizQuestionSeed[], levels: readonly string[], avoid: string | null): number {
  const allowed = new Set(levels);
  const first = items.findIndex((q) => allowed.has(q.level.trim()) && q.text !== avoid);
  return first !== -1 ? first : items.findIndex((q) => allowed.has(q.level.trim()));
}

function pickIndexByOrder(items: readonly QuizQuestionSeed[], levels: readonly string[], avoid: string | null): number {
  for (const skip of [true, false]) {
    for (const lvl of levels) {
      const idx = items.findIndex((q) => q.level.trim() === lvl && (!skip || q.text !== avoid));
      if (idx !== -1) return idx;
    }
  }
  return -1;
}

export function drawNextQuestion(deck: QuestionDeck, ctx: DrawContext): DrawnQuestionResult {
  const pref = resolveDifficultyBand(ctx);
  if (deck.source.length === 0) return { question: null, band: pref.band, usedFallback: false };
  if (deck.remaining.length === 0) deck.remaining = orderWithSmartPick(deck.source, deck.knownVocabSet, deck.picker);
  const avoid = deck.remaining.length > 1 ? deck.lastText : null;
  let idx = pickIndexInSet(deck.remaining, pref.preferred, avoid);
  let usedFallback = false;
  if (idx === -1) { idx = pickIndexByOrder(deck.remaining, pref.fallback, avoid); usedFallback = idx !== -1; }
  if (idx === -1) { idx = avoid ? Math.max(0, deck.remaining.findIndex((q) => q.text !== avoid)) : 0; usedFallback = true; }
  const [question] = deck.remaining.splice(idx, 1);
  deck.lastText = question?.text ?? deck.lastText;
  return { question: question ?? null, band: pref.band, usedFallback };
}

export function countWeakQuestionsInPool(pool: readonly QuizQuestionSeed[], srsItems: Readonly<Record<string, SrsItem>>, knownVocabSet?: ReadonlySet<string>, now: number = Date.now()): number {
  const seen = new Set<string>();
  let total = 0;
  for (const q of pool) {
    const key = extractVocabSrsKey(q, knownVocabSet);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (isWeakCard(srsItems[key], now)) total += 1;
  }
  return total;
}
