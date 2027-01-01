import { mergeProgressValue, SYNC_PREFIX } from "@/lib/account-sync-merge";
import { OFFLINE_QUEUE_KEY } from "@/lib/offline-queue";
import { BOOK_IDS, isValidBookId, normalizeBookId } from "../_lib/book";
import { serializeAttemptDetail } from "../attempts/route";
import { normalizeNoteWord } from "../notes/route";

const BOOKS = BOOK_IDS;
export const ATTEMPT_CATEGORIES = [
  "grammar", "vocabulary", "vocab", "all", "speed-quiz", "cloze", "wordle", "scramble",
  "memory", "sentence", "listen", "daily", "weekly", "mixed", "word-search",
  "flappy-quiz", "snakes-ladders", "crossword", "hangman", "sentence-builder",
  "duel", "duel-online", "listening-hunt", "adventure-map", "fps-shooter",
  "spelling-bee", "20-questions", "odd-one-out", "riddles", "proverbs",
  "connections", "falling", "srs", "reading", "speaking", "writing", "live-quiz",
] as const;
const CATEGORIES = ATTEMPT_CATEGORIES;

export const MAX_PROGRESS = 3000;
export const MAX_ATTEMPTS = 500;
export const MAX_STATES = 6000;
export const MAX_NOTES = 1500;
export const MAX_IMPORT_LESSON = 50;

const KEY_MAX = 120;
const VALUE_MAX = 512 * 1024;
const NOTE_MAX = 500;
const NAME_MAX = 40;
const DETAIL_MAX = 64 * 1024;
export const CHUNK = 60;

type IncomingProgress = { key?: unknown; value?: unknown };
type IncomingState = {
  book?: unknown; cardKey?: unknown; cardType?: unknown; chapter?: unknown;
  ease?: unknown; interval?: unknown; reps?: unknown; lapses?: unknown;
  streak?: unknown; dueAt?: unknown; lastGrade?: unknown;
};
type IncomingNote = { book?: unknown; word?: unknown; note?: unknown };
type IncomingAttempt = {
  book?: unknown; category?: unknown; lesson?: unknown; total?: unknown;
  correct?: unknown; duration?: unknown; name?: unknown; detail?: unknown; createdAt?: unknown;
};

function clamp(v: number, min: number, max: number) { return Math.min(max, Math.max(min, v)); }

function toInt(v: unknown, fallback: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function toNum(v: unknown, fallback: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

function cleanText(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= 1 && t.length <= max ? t : null;
}

function toDate(v: unknown): Date {
  if (typeof v === "string" || typeof v === "number") {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

export function parseProgressRows(raw: unknown): { key: string; value: string }[] {
  if (!Array.isArray(raw)) return [];
  const byKey = new Map<string, string>();
  for (const item of raw.slice(0, MAX_PROGRESS)) {
    if (!item || typeof item !== "object") continue;
    const p = item as IncomingProgress;
    const key = cleanText(p.key, KEY_MAX);
    if (!key || !key.startsWith(SYNC_PREFIX) || key === OFFLINE_QUEUE_KEY) continue;
    if (typeof p.value !== "string" || p.value.length > VALUE_MAX) continue;
    const prev = byKey.get(key);
    byKey.set(key, prev !== undefined ? mergeProgressValue(key, prev, p.value) : p.value);
  }
  return Array.from(byKey.entries()).map(([key, value]) => ({ key, value }));
}

export interface ParsedReviewStateRow {
  book: string; cardKey: string; cardType: string; chapter: number;
  ease: number; interval: number; reps: number; lapses: number;
  streak: number; dueAt: Date; lastGrade: number | null;
}

export function parseReviewStateRows(raw: unknown): ParsedReviewStateRow[] {
  if (!Array.isArray(raw)) return [];
  const rows: ParsedReviewStateRow[] = [];
  for (const item of raw.slice(0, MAX_STATES)) {
    if (!item || typeof item !== "object") continue;
    const s = item as IncomingState;
    if (!isValidBookId(s.book)) continue;
    const book = normalizeBookId(s.book);
    if (!(BOOKS as readonly string[]).includes(book) || typeof s.cardKey !== "string") continue;
    const cardKey = s.cardKey.trim().replace(/\s+/g, " ");
    if (cardKey.length < 1 || cardKey.length > 128) continue;

    rows.push({
      book,
      cardKey,
      cardType: s.cardType === "verb" ? "verb" : "word",
      chapter: clamp(toInt(s.chapter, 0), 0, 99),
      ease: clamp(toNum(s.ease, 2.5), 1.3, 3.5),
      interval: clamp(toNum(s.interval, 0), 0, 365),
      reps: clamp(toInt(s.reps, 0), 0, 99999),
      lapses: clamp(toInt(s.lapses, 0), 0, 99999),
      streak: clamp(toInt(s.streak, 0), 0, 99999),
      dueAt: toDate(s.dueAt),
      lastGrade: s.lastGrade === 0 || s.lastGrade === 1 || s.lastGrade === 2 ? s.lastGrade : null,
    });
  }
  return rows;
}

export function parseWordNoteRows(raw: unknown): { book: string; word: string; note: string }[] {
  if (!Array.isArray(raw)) return [];
  const byKey = new Map<string, { book: string; word: string; note: string }>();
  for (const item of raw.slice(0, MAX_NOTES)) {
    if (!item || typeof item !== "object") continue;
    const n = item as IncomingNote;
    if (!isValidBookId(n.book)) continue;
    const book = normalizeBookId(n.book);
    if (!(BOOKS as readonly string[]).includes(book)) continue;
    const word = normalizeNoteWord(n.word);
    const note = cleanText(n.note, NOTE_MAX);
    if (!word || !note) continue;
    const composite = `${book}:${word}`;
    const prev = byKey.get(composite);
    if (!prev || note.length > prev.note.length + 6) {
      byKey.set(composite, { book, word, note });
    }
  }
  return Array.from(byKey.values());
}

export interface ParsedAttemptRow {
  book: string; category: string; lesson: number; total: number;
  correct: number; duration: number; name: string | null; detail: string | null; createdAt: Date;
}

export type AttemptSignatureInput = Pick<
  ParsedAttemptRow,
  "book" | "category" | "lesson" | "total" | "correct" | "duration" | "createdAt"
>;

export function attemptSignature(a: AttemptSignatureInput): string {
  return `${a.book}|${a.category}|${a.lesson}|${a.total}|${a.correct}|${a.duration}|${a.createdAt.toISOString()}`;
}

export function dedupeAttemptRows(
  rows: ParsedAttemptRow[],
  existingSignatures: Iterable<string> = [],
): ParsedAttemptRow[] {
  const seen = new Set<string>(existingSignatures);
  const unique: ParsedAttemptRow[] = [];
  for (const row of rows) {
    const sig = attemptSignature(row);
    if (seen.has(sig)) continue;
    seen.add(sig);
    unique.push(row);
  }
  return unique;
}

export function parseAttemptRows(raw: unknown, fallbackName?: string | null): ParsedAttemptRow[] {
  if (!Array.isArray(raw)) return [];
  const cleanFallback =
    typeof fallbackName === "string" && fallbackName.trim() !== ""
      ? fallbackName.trim().replace(/\s+/g, " ").slice(0, NAME_MAX)
      : null;
  const rows: ParsedAttemptRow[] = [];
  for (const item of raw.slice(-MAX_ATTEMPTS)) {
    if (!item || typeof item !== "object") continue;
    const a = item as IncomingAttempt;
    const book = normalizeBookId(a.book);
    const normCat = typeof a.category === "string" ? a.category.trim().toLowerCase() : "";
    const category = (CATEGORIES as readonly string[]).includes(normCat) ? normCat : "all";
    const total = clamp(toInt(a.total, 0), 0, 500);
    if (total <= 0) continue;
    const correct = clamp(toInt(a.correct, 0), 0, total);
    const name =
      typeof a.name === "string" && a.name.trim() !== ""
        ? a.name.trim().replace(/\s+/g, " ").slice(0, NAME_MAX)
        : cleanFallback;
    const detail = typeof a.detail === "string" ? a.detail.slice(0, DETAIL_MAX) : serializeAttemptDetail(a.detail);

    rows.push({
      book, category, lesson: clamp(toInt(a.lesson, 0), 0, MAX_IMPORT_LESSON),
      total, correct, duration: clamp(toInt(a.duration, 0), 0, 14400),
      name, detail, createdAt: toDate(a.createdAt),
    });
  }
  return rows;
}
