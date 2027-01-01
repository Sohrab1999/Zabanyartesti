// ─── اعتبارسنجی سخت‌گیرانهٔ JSON جدول نیمه‌کاره (نسخهٔ ۲ + TTL ۷۲ساعته) ───

import { parseDraftCellKey, type CrosswordPuzzle } from "./grid-math";
import { COUNT_OPTIONS } from "./types";
import {
  DRAFT_TTL_MS,
  DRAFT_VERSION,
  MAX_BOOK_ID_LEN,
  MAX_FUTURE_SKEW_MS,
  MAX_MEANING_LEN,
  MAX_MISSED_WORDS,
  MAX_SEED_LEN,
  MAX_WORD_TEXT_LEN,
  type CrosswordDraft,
  type MissedWord,
} from "./draft-schema";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function validatePuzzle(raw: unknown): CrosswordPuzzle | null {
  if (!isPlainObject(raw)) return null;
  const p = raw as unknown as CrosswordPuzzle;
  if (!Number.isInteger(p.rows) || !Number.isInteger(p.cols)) return null;
  if (p.rows < 3 || p.cols < 3 || p.rows > 13 || p.cols > 13) return null;
  if (!Array.isArray(p.grid) || p.grid.length !== p.rows) return null;
  for (const row of p.grid) {
    if (!Array.isArray(row) || row.length !== p.cols) return null;
    for (const cell of row) {
      if (!isPlainObject(cell)) return null;
      if (typeof cell.letter !== "string" || (cell.letter !== "" && !/^[A-Z]$/.test(cell.letter))) return null;
      if (cell.num !== null && (!Number.isInteger(cell.num) || (cell.num as number) <= 0)) return null;
    }
  }
  if (!Array.isArray(p.placements) || p.placements.length === 0) return null;
  for (let idx = 0; idx < p.placements.length; idx++) {
    const pl = p.placements[idx];
    if (!isPlainObject(pl) || pl.id !== idx) return null;
    if (typeof pl.num !== "number" || !Number.isInteger(pl.num) || pl.num <= 0) return null;
    if (typeof pl.word !== "string" || !/^[A-Z]{3,9}$/.test(pl.word)) return null;
    if (typeof pl.raw !== "string" || pl.raw.trim().length === 0 || pl.raw.length > MAX_WORD_TEXT_LEN) return null;
    if (typeof pl.meaning !== "string" || pl.meaning.length === 0 || pl.meaning.length > MAX_MEANING_LEN) return null;
    if (!Number.isInteger(pl.row) || !Number.isInteger(pl.col)) return null;
    if (pl.dir !== "across" && pl.dir !== "down") return null;
    const endR = pl.dir === "down" ? pl.row + pl.word.length - 1 : pl.row;
    const endC = pl.dir === "across" ? pl.col + pl.word.length - 1 : pl.col;
    if (pl.row < 0 || pl.col < 0 || endR >= p.rows || endC >= p.cols) return null;
    for (let j = 0; j < pl.word.length; j++) {
      const r = pl.dir === "down" ? pl.row + j : pl.row;
      const c = pl.dir === "across" ? pl.col + j : pl.col;
      if (p.grid[r]![c]!.letter !== pl.word[j]) return null;
    }
  }
  return p;
}

function parseMissedWords(raw: unknown): MissedWord[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_MISSED_WORDS) return null;
  const out: MissedWord[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) return null;
    if (typeof item.front !== "string" || item.front.trim().length === 0 || item.front.length > MAX_WORD_TEXT_LEN) return null;
    if (typeof item.back !== "string" || item.back.trim().length === 0 || item.back.length > MAX_MEANING_LEN) return null;
    out.push({ front: item.front, back: item.back });
  }
  return out;
}

function parseHintedWords(raw: unknown): string[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_MISSED_WORDS) return null;
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string" || item.trim().length === 0 || item.length > MAX_WORD_TEXT_LEN) return null;
    out.push(item);
  }
  return out;
}

/** اعتبارسنجی سخت‌گیرانهٔ draft خوانده‌شده — هر ایراد یا انقضای >۷۲ ساعت = null */
export function parseDraft(raw: string | null, now = Date.now()): CrosswordDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed)) return null;
    if (parsed.version !== undefined && parsed.version !== 1 && parsed.version !== DRAFT_VERSION) return null;
    if (typeof parsed.bookId !== "string" || parsed.bookId.length === 0 || parsed.bookId.length > MAX_BOOK_ID_LEN) return null;
    if (typeof parsed.lesson !== "number" || !Number.isInteger(parsed.lesson)) return null;
    if (typeof parsed.wordCount !== "number" || !COUNT_OPTIONS.includes(parsed.wordCount)) return null;
    if (typeof parsed.savedAt !== "number" || !Number.isFinite(parsed.savedAt) || parsed.savedAt <= 0) return null;
    if (now - parsed.savedAt > DRAFT_TTL_MS || parsed.savedAt - now > MAX_FUTURE_SKEW_MS) return null;
    if (typeof parsed.hints !== "number" || !Number.isInteger(parsed.hints) || parsed.hints < 0) return null;
    if (typeof parsed.secs !== "number" || !Number.isFinite(parsed.secs) || parsed.secs < 0) return null;
    if (!isPlainObject(parsed.cells)) return null;

    const p = validatePuzzle(parsed.puzzle);
    if (!p) return null;

    const cells: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.cells)) {
      if (typeof v !== "string" || !/^[A-Z]$/.test(v)) return null;
      const coord = parseDraftCellKey(k);
      if (!coord) return null;
      const cell = p.grid[coord[0]]?.[coord[1]];
      if (!cell || cell.letter === "") return null;
      cells[k] = v;
    }

    if (!Array.isArray(parsed.solved)) return null;
    const seenSolved = new Set<number>();
    for (const id of parsed.solved) {
      if (typeof id !== "number" || !Number.isInteger(id) || id < 0 || id >= p.placements.length || seenSolved.has(id)) {
        return null;
      }
      seenSolved.add(id);
    }

    let dailySeed: string | null = null;
    if (parsed.dailySeed !== undefined && parsed.dailySeed !== null) {
      if (typeof parsed.dailySeed !== "string" || parsed.dailySeed.length === 0 || parsed.dailySeed.length > MAX_SEED_LEN) {
        return null;
      }
      dailySeed = parsed.dailySeed;
    }

    let wrongChecked = 0;
    if (parsed.wrongChecked !== undefined) {
      if (typeof parsed.wrongChecked !== "number" || !Number.isInteger(parsed.wrongChecked) || parsed.wrongChecked < 0) {
        return null;
      }
      wrongChecked = parsed.wrongChecked;
    }

    const missedWords = parseMissedWords(parsed.missedWords);
    if (!missedWords) return null;

    const hintedWords = parseHintedWords(parsed.hintedWords);
    if (!hintedWords) return null;

    return {
      version: DRAFT_VERSION,
      bookId: parsed.bookId,
      lesson: parsed.lesson,
      wordCount: parsed.wordCount,
      cells,
      savedAt: parsed.savedAt,
      puzzle: p,
      solved: Array.from(seenSolved),
      hints: parsed.hints,
      secs: parsed.secs,
      dailySeed,
      wrongChecked,
      missedWords,
      hintedWords,
    };
  } catch {
    return null;
  }
}
