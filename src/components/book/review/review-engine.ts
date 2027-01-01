import type { IrregularVerb, VocabEntry } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import { DAY_MS, isLeech } from "@/lib/srs-engine";

export {
  collectScopeKeys,
  countBookDueSrs,
  filterReviewScope,
  summarizeBookSrsBoxes,
  type BookSrsBoxBucket,
  type BookSrsCounts,
  type ReviewScope,
} from "./review-metrics";

export type Phase = "setup" | "playing" | "done";
export const QUEUE_CAP = 60;
export const fa = (n: number) => n.toLocaleString("fa-IR");

export interface QueueCard {
  key: string;
  kind: "word" | "verb";
  front: string;
  meaning: string;
  lessonLabel: string;
  phonetic?: string;
  example?: string;
  past?: string;
  participle?: string;
  isNewCard: boolean;
  dueAt: number;
  lapses: number;
}

export const EMPTY_QUEUE: QueueCard[] = [];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * صف استاندارد مرور: کارت‌های سررسید (صعودی dueAt) + کارت‌های نو تا سقف
 * باقی‌ماندهٔ روز (به‌ترتیب درس، شافل درون‌درس؛ فعل‌ها در پایان) — سقف کل ۶۰.
 */
export function buildQueue(
  srs: Record<string, SrsItem>,
  words: VocabEntry[],
  verbs: IrregularVerb[],
  now: number,
  newLimit: number,
  newDone: number,
): QueueCard[] {
  const due: QueueCard[] = [];
  const newByLesson = new Map<number, QueueCard[]>();
  const newVerbs: QueueCard[] = [];
  let totalNew = 0;

  for (const w of words) {
    const st = srs[w.word];
    if (!st || st.reps === 0) {
      totalNew++;
      const card: QueueCard = {
        key: w.word, kind: "word", front: w.word, meaning: w.meaning,
        lessonLabel: w.lessonLabel, phonetic: w.phonetic, example: w.example,
        isNewCard: true, dueAt: Number.MAX_SAFE_INTEGER, lapses: 0,
      };
      const list = newByLesson.get(w.lesson);
      if (list) list.push(card);
      else newByLesson.set(w.lesson, [card]);
    } else if (st.dueAt <= now) {
      due.push({
        key: w.word, kind: "word", front: w.word, meaning: w.meaning,
        lessonLabel: w.lessonLabel, phonetic: w.phonetic, example: w.example,
        isNewCard: false, dueAt: st.dueAt, lapses: st.lapses,
      });
    }
  }

  for (const v of verbs) {
    const key = `v:${v.base}`;
    const st = srs[key];
    if (!st || st.reps === 0) {
      totalNew++;
      newVerbs.push({
        key, kind: "verb", front: v.base, meaning: v.meaning, lessonLabel: "فعل",
        past: v.past, participle: v.participle, isNewCard: true, dueAt: Number.MAX_SAFE_INTEGER, lapses: 0,
      });
    } else if (st.dueAt <= now) {
      due.push({
        key, kind: "verb", front: v.base, meaning: v.meaning, lessonLabel: "فعل",
        past: v.past, participle: v.participle, isNewCard: false, dueAt: st.dueAt, lapses: st.lapses,
      });
    }
  }

  due.sort((a, b) => a.dueAt - b.dueAt);
  const newCards: QueueCard[] = [];
  for (const lesson of [...newByLesson.keys()].sort((a, b) => a - b)) {
    newCards.push(...shuffle(newByLesson.get(lesson)!));
  }
  newCards.push(...shuffle(newVerbs));

  const remaining = Math.max(0, Math.min(newLimit - newDone, totalNew));
  return [...due, ...newCards.slice(0, remaining)].slice(0, QUEUE_CAP);
}

/** فهرست کارت‌های دردسرساز — پرتکرارترین فراموشی‌ها اول */
export function collectLeeches(srs: Record<string, SrsItem>, words: VocabEntry[], verbs: IrregularVerb[]): QueueCard[] {
  const out: QueueCard[] = [];
  for (const w of words) {
    const st = srs[w.word];
    if (isLeech(st)) {
      out.push({
        key: w.word, kind: "word", front: w.word, meaning: w.meaning,
        lessonLabel: w.lessonLabel, phonetic: w.phonetic, example: w.example,
        isNewCard: false, dueAt: st.dueAt, lapses: st.lapses,
      });
    }
  }
  for (const v of verbs) {
    const key = `v:${v.base}`;
    const st = srs[key];
    if (isLeech(st)) {
      out.push({
        key, kind: "verb", front: v.base, meaning: v.meaning, lessonLabel: "فعل",
        past: v.past, participle: v.participle, isNewCard: false, dueAt: st.dueAt, lapses: st.lapses,
      });
    }
  }
  return out.sort((a, b) => b.lapses - a.lapses);
}

/** شمارش کارت‌های نو (واژه + فعل) — هرگز وارد چرخه نشده‌اند */
export function countNew(srs: Record<string, SrsItem>, words: VocabEntry[], verbs: IrregularVerb[]): number {
  let n = 0;
  for (const w of words) {
    const st = srs[w.word];
    if (!st || st.reps === 0) n++;
  }
  for (const v of verbs) {
    const st = srs[`v:${v.base}`];
    if (!st || st.reps === 0) n++;
  }
  return n;
}

/** پیش‌بینی بار مرور ۷ روز آینده از کارت‌های در چرخه (سرریز گذشته → ستون «امروز») */
export function buildForecast(
  srs: Record<string, SrsItem>,
  now: number,
  scopedKeys?: ReadonlySet<string>,
): { label: string; count: number }[] {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const day0 = start.getTime();
  const fmt = new Intl.DateTimeFormat("fa-IR", { weekday: "short" });
  const out: { label: string; count: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const from = day0 + i * DAY_MS;
    const to = from + DAY_MS;
    let count = 0;
    for (const [key, st] of Object.entries(srs)) {
      if (scopedKeys && !scopedKeys.has(key)) continue;
      if (st.reps > 0 && (i === 0 ? st.dueAt < to : st.dueAt >= from && st.dueAt < to)) count++;
    }
    out.push({ label: i === 0 ? "امروز" : i === 1 ? "فردا" : fmt.format(new Date(from)), count });
  }
  return out;
}

export function formatSessionDuration(elapsedMs: number): string {
  const safeMs = Math.max(0, elapsedMs);
  const elapsedMin = Math.floor(safeMs / 60_000);
  const elapsedSec = Math.floor((safeMs % 60_000) / 1000);
  return elapsedMin > 0 ? `${fa(elapsedMin)} دقیقه و ${fa(elapsedSec)} ثانیه` : `${fa(elapsedSec)} ثانیه`;
}
