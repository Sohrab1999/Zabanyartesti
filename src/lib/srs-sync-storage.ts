import { BOOKS } from "@/data/books/registry";
import { sanitize, type SrsGrade, type SrsState } from "./srs-engine";

export interface SrsRow {
  book: string;
  cardKey: string;
  cardType: "word" | "verb";
  chapter: number;
  ease: number;
  interval: number;
  reps: number;
  lapses: number;
  streak: number;
  dueAt: string;
  lastGrade: SrsGrade | null;
}

export const SRS_BOOK_IDS: string[] = BOOKS.map((b) => b.id as string);

export function srsKeyOf(bookId: string): string {
  return `visionone:book:${bookId}:srs`;
}

export function readBookSrs(bookId: string): Record<string, SrsState> {
  try {
    const raw = localStorage.getItem(srsKeyOf(bookId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    const out: Record<string, SrsState> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== "object") continue;
      const st = sanitize(value as unknown as SrsState);
      if (st) out[key] = st;
    }
    return out;
  } catch {
    return {};
  }
}

export function writeBookSrs(bookId: string, data: Record<string, SrsState>): void {
  try {
    localStorage.setItem(srsKeyOf(bookId), JSON.stringify(data));
  } catch {
    /* noop */
  }
}

export function rowToState(row: SrsRow): SrsState | undefined {
  const dueAt = Date.parse(row.dueAt);
  return sanitize({
    ease: row.ease,
    interval: row.interval,
    reps: row.reps,
    lapses: row.lapses,
    streak: row.streak,
    dueAt: Number.isFinite(dueAt) ? dueAt : Date.now(),
    lastGrade: row.lastGrade ?? null,
  });
}

export function stateToRow(bookId: string, cardKey: string, st: SrsState): SrsRow {
  return {
    book: bookId,
    cardKey,
    cardType: cardKey.startsWith("v:") ? "verb" : "word",
    chapter: 0,
    ease: st.ease,
    interval: st.interval,
    reps: st.reps,
    lapses: st.lapses,
    streak: st.streak,
    dueAt: new Date(st.dueAt).toISOString(),
    lastGrade: st.lastGrade ?? null,
  };
}
