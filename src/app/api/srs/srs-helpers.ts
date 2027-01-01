import { BOOK_IDS, isValidBookId, normalizeBookId } from "../_lib/book";

const BOOKS = BOOK_IDS;
export const MAX_STATES = 6000;

export type IncomingState = {
  book?: unknown; cardKey?: unknown; cardType?: unknown; chapter?: unknown;
  ease?: unknown; interval?: unknown; reps?: unknown; lapses?: unknown;
  streak?: unknown; dueAt?: unknown; lastGrade?: unknown;
};

export type SanitizedState = {
  book: string; cardKey: string; cardType: string; chapter: number;
  ease: number; interval: number; reps: number; lapses: number;
  streak: number; dueAt: Date; lastGrade: number | null;
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function toInt(v: unknown, fallback: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function toNum(v: unknown, fallback: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

export function mergeSrsReviewState(
  existing: SanitizedState | undefined,
  incoming: SanitizedState,
): SanitizedState {
  if (!existing || incoming.reps >= existing.reps) return incoming;
  return {
    ...incoming,
    ease: existing.ease,
    interval: existing.interval,
    reps: existing.reps,
    lapses: Math.max(existing.lapses, incoming.lapses),
    streak: Math.max(existing.streak, incoming.streak),
    dueAt: existing.dueAt,
    lastGrade: existing.lastGrade ?? incoming.lastGrade,
  };
}

export function deduplicateIncomingSrsStates(
  states: ReadonlyArray<SanitizedState>,
): SanitizedState[] {
  const map = new Map<string, SanitizedState>();
  for (const st of states) {
    const key = `${st.book}:${st.cardKey}`;
    map.set(key, mergeSrsReviewState(map.get(key), st));
  }
  return Array.from(map.values());
}

export function parseIncomingSrsStates(raw: unknown[]): SanitizedState[] {
  const parsed: SanitizedState[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const s = item as IncomingState;
    if (!isValidBookId(s.book)) continue;
    const book = normalizeBookId(s.book);
    if (!(BOOKS as readonly string[]).includes(book)) continue;
    if (typeof s.cardKey !== "string") continue;
    const cardKey = s.cardKey.trim().replace(/\s+/g, " ");
    if (cardKey.length < 1 || cardKey.length > 128) continue;

    let dueAt = new Date();
    if (typeof s.dueAt === "string" || typeof s.dueAt === "number") {
      const d = new Date(s.dueAt);
      if (!Number.isNaN(d.getTime())) dueAt = d;
    }

    parsed.push({
      book,
      cardKey,
      cardType: s.cardType === "verb" ? "verb" : "word",
      chapter: clamp(toInt(s.chapter, 0), 0, 99),
      ease: clamp(toNum(s.ease, 2.5), 1.3, 3.5),
      interval: clamp(toNum(s.interval, 0), 0, 365),
      reps: clamp(toInt(s.reps, 0), 0, 99999),
      lapses: clamp(toInt(s.lapses, 0), 0, 99999),
      streak: clamp(toInt(s.streak, 0), 0, 99999),
      dueAt,
      lastGrade: s.lastGrade === 0 || s.lastGrade === 1 || s.lastGrade === 2 ? s.lastGrade : null,
    });
  }
  return deduplicateIncomingSrsStates(parsed);
}
