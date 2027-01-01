"use client";

import { createPersistedStore } from "./persisted-store";

/**
 * استور دفترچهٔ اشتباهات (نسخهٔ ۳ — تاریخ‌دار + شمارندهٔ تکرار خطا)
 * کلید اسکوپ‌شدهٔ هر کتاب: `visionone:book:<id>:mistakes`.
 * ردیف‌های نسخهٔ ۱ (رشته) و نسخهٔ ۲ (بدون count) به‌صورت خودکار با `count: 1` مهاجرت می‌کنند.
 */

export interface MistakeEntry {
  /** شناسهٔ سؤال */
  id: string;
  /** زمان ISO آخرین ثبت اشتباه — در ردیف‌های قدیمی "" است */
  at: string;
  /** تعداد دفعات غلط‌زدن این سؤال (حداقل ۱) */
  count: number;
}

const MAX_MISTAKES = 300;
const EMPTY: MistakeEntry[] = [];

export function parseMistakeEntries(raw: string): MistakeEntry[] {
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) return EMPTY;
  const seen = new Set<string>();
  const out: MistakeEntry[] = [];
  for (const x of parsed) {
    let entry: MistakeEntry | null = null;
    if (typeof x === "string" && x.trim()) {
      entry = { id: x.trim(), at: "", count: 1 };
    } else if (typeof x === "object" && x !== null && typeof (x as { id?: unknown }).id === "string") {
      const o = x as { id: string; at?: unknown; count?: unknown };
      const id = o.id.trim();
      if (id) {
        const rawCount = typeof o.count === "number" && Number.isFinite(o.count) ? Math.floor(o.count) : 1;
        entry = { id, at: typeof o.at === "string" ? o.at : "", count: Math.max(1, rawCount) };
      }
    }
    if (entry && !seen.has(entry.id)) {
      seen.add(entry.id);
      out.push(entry);
    }
  }
  return out.slice(0, MAX_MISTAKES);
}

const mistakesStore = createPersistedStore<MistakeEntry[]>({
  key: "mistakes",
  scope: "book",
  initial: EMPTY,
  parse: parseMistakeEntries,
});

export function recordMistake(id: string): void {
  const cur = mistakesStore.get();
  const prev = cur.find((x) => x.id === id);
  const rest = cur.filter((x) => x.id !== id);
  const nextCount = (prev?.count ?? 0) + 1;
  const next: MistakeEntry[] = [{ id, at: new Date().toISOString(), count: nextCount }, ...rest];
  mistakesStore.set(next.slice(0, MAX_MISTAKES));
}

export function resolveMistake(id: string): void {
  const cur = mistakesStore.get();
  if (!cur.some((x) => x.id === id)) return;
  mistakesStore.set(cur.filter((x) => x.id !== id));
}

export function resolveMistakesBulk(ids: readonly string[]): number {
  if (ids.length === 0) return 0;
  const drop = new Set(ids);
  const cur = mistakesStore.get();
  const next = cur.filter((x) => !drop.has(x.id));
  const removed = cur.length - next.length;
  if (removed > 0) mistakesStore.set(next);
  return removed;
}

export function clearMistakes(): void {
  mistakesStore.set(EMPTY);
}

export function getMistakeEntries(): MistakeEntry[] {
  return mistakesStore.get();
}

export function getMistakeCount(): number {
  return mistakesStore.get().length;
}

export function useMistakes(): {
  entries: MistakeEntry[];
  count: number;
  clear: () => void;
} {
  const entries = mistakesStore.useValue();
  return { entries, count: entries.length, clear: clearMistakes };
}
