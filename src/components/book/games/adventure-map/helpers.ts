/**
 * توابع کمکی ذخیره‌سازی و مقداردهی اولیهٔ «نقشه ماجراجویی» (فاز ۲-۱).
 */

import { notifyGameData } from "../shared";
import { normalizeRelicIds } from "./relics";
import {
  DEFAULT_ORDER,
  TOTAL_STAGES,
  type AdventureProgress,
  type ChallengeState,
  type StageType,
  type Tile,
} from "./types";

/** واژهٔ پایه — حذف نشانه‌های دستوری داخل پرانتز: "dry (adj.)" → "dry" */
export function baseWord(w: string): string {
  return w.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

/** ستارهٔ پایهٔ مرحله بر اساس تعداد خطای مؤثر */
export function starsOf(errors: number): number {
  return errors <= 0 ? 3 : errors === 1 ? 2 : 1;
}

/** تولید کاشی‌های برهم‌ریخته برای واژهٔ حروف جابه‌جا (همواره متفاوت از ترتیب درست برای طول > ۱) */
export function scrambleTilesOf(word: string): Tile[] {
  const arr = word.split("").map((letter, id) => ({ id, letter }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (word.length > 1 && arr.map((t) => t.letter).join("") === word) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/** ادغام یکتای شناسهٔ واژگان با سقف کنترل‌شده برای جلوگیری از رشد بی‌رویهٔ localStorage */
export function mergeUniqueWords(
  existing: readonly string[] | undefined,
  incoming: readonly string[],
  limit = 250,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [...(existing ?? []), ...incoming]) {
    const w = typeof raw === "string" ? raw.trim() : "";
    if (w && !seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
  }
  return out.length > limit ? out.slice(out.length - limit) : out;
}

export function blankChallenge(idx: number, type: StageType): ChallengeState {
  return {
    idx,
    type,
    errors: 0,
    shieldUsed: false,
    hintUsed: false,
    eliminatedOptions: [],
    hintPairIds: [],
    questions: [],
    qIdx: 0,
    picked: null,
    word: "",
    meaning: "",
    tiles: [],
    slots: [],
    spellQueue: [],
    spellIdx: 0,
    shake: false,
    cards: [],
    sel: null,
    matchedIds: [],
    wrongIds: [],
    saidIds: [],
    boss: null,
    resultStars: null,
    timeSecs: 0,
    missed: [],
    unlockedRelicSlot: null,
    xpAwarded: 0,
  };
}

/** خواندن پیشرفت از localStorage با اعتبارسنجی کامل، مهاجرت یادگارها و بازیابی واژگان دیده‌شده/خطاشده */
export function readProgress(key: string): AdventureProgress | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<AdventureProgress>;
    if (!Array.isArray(p.stars) || p.stars.length !== TOTAL_STAGES || !p.stars.every((s) => typeof s === "number")) return null;
    if (!Array.isArray(p.done) || p.done.length !== TOTAL_STAGES || !p.done.every((d) => typeof d === "boolean")) return null;
    const order =
      Array.isArray(p.order) &&
      p.order.length === TOTAL_STAGES &&
      p.order.every((n) => typeof n === "number" && n >= 0 && n <= 4)
        ? (p.order as StageType[])
        : null;
    return {
      stars: p.stars,
      done: p.done,
      order,
      relics: normalizeRelicIds(p.relics),
      usedWordIds: mergeUniqueWords(undefined, Array.isArray(p.usedWordIds) ? p.usedWordIds : []),
      missedWordIds: mergeUniqueWords(undefined, Array.isArray(p.missedWordIds) ? p.missedWordIds : []),
    };
  } catch {
    return null;
  }
}

export function writeProgress(key: string, p: AdventureProgress): void {
  try {
    localStorage.setItem(key, JSON.stringify(p));
  } catch {
    /* noop */
  }
  notifyGameData();
}

/** ترتیب چالش‌های این دور — مرحلهٔ ۸ همواره «خوان آخر» (`4`) است (حتی برای ذخیره‌های قدیمی) */
export function orderOf(p: AdventureProgress): StageType[] {
  const base = p.order && p.order.length === TOTAL_STAGES ? p.order.slice() : DEFAULT_ORDER.slice();
  base[TOTAL_STAGES - 1] = 4;
  return base;
}

/** نوع دقیق مرحله در اندیس `idx` */
export function stageTypeAt(p: AdventureProgress, idx: number): StageType {
  return orderOf(p)[idx] ?? (idx === TOTAL_STAGES - 1 ? 4 : 0);
}
