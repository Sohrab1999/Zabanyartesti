import { shuffle } from "@/lib/utils";
import { loadBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";

export interface RawQuestionRecord {
  id: string;
  book: string;
  category: string;
  lesson: number;
  scope: string;
  text: string;
  options: string;
  answer: number;
  level: string;
  explanation: string | null;
}

export interface QuestionFilterParams {
  book: BookId;
  category?: string;
  lesson?: number;
  level?: string;
  ids?: string[];
}

/** PRNG قطعی (mulberry32) برای انتخاب چالش روزانه و هفتگی */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** هش قطعی FNV-1a رشته به عدد ۳۲-بیتی بدون علامت — برای seed مستقل هر کتاب */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(arr: T[], seed: number): T[] {
  return shuffle(arr, mulberry32(seed));
}

export function todayKey(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function weekStart(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return d;
}

export function weekKeyOf(now = new Date()): string {
  const s = weekStart(now);
  const mm = String(s.getMonth() + 1).padStart(2, "0");
  const dd = String(s.getDate()).padStart(2, "0");
  return `${s.getFullYear()}-${mm}-${dd}`;
}

export function weekIndexOf(now = new Date()): number {
  const s = weekStart(now);
  const dayOfYear = Math.floor(
    (s.getTime() - new Date(s.getFullYear(), 0, 1).getTime()) / 86400000,
  );
  return Math.floor(dayOfYear / 7) + 1;
}

/**
 * واکشی بذر استاتیک سؤالات یک کتاب به عنوان Fallback امن زمانی که دیتابیس SQLite
 * برای آن کتاب رکوردی نداشته باشد (تضمین عدم دریافت pool: 0 در تمام ۱۱ کتاب).
 */
export async function loadStaticBookQuestions(
  filter: QuestionFilterParams,
): Promise<RawQuestionRecord[]> {
  const data = await loadBookData(filter.book);
  const seed = data?.quiz?.seed ?? [];
  if (seed.length === 0) return [];

  const records: RawQuestionRecord[] = seed.map((q, idx) => ({
    id: `seed-${filter.book}-${idx + 1}`,
    book: filter.book,
    category: q.category,
    lesson: q.lesson,
    scope: q.scope,
    text: q.text,
    options: JSON.stringify(q.options),
    answer: q.answer,
    level: q.level,
    explanation: q.explanation ?? null,
  }));

  if (filter.ids && filter.ids.length > 0) {
    const idSet = new Set(filter.ids);
    return records.filter((r) => idSet.has(r.id));
  }

  return records.filter((r) => {
    if (filter.category && r.category !== filter.category) return false;
    if (filter.lesson !== undefined && r.lesson !== filter.lesson) return false;
    if (filter.level && r.level !== filter.level) return false;
    return true;
  });
}

/** محاسبه متادیتای بانک سؤال از روی بذر استاتیک کتاب در صورت خالی بودن جدول دیتابیس */
export async function getStaticBookQuestionsMeta(book: BookId): Promise<{
  total: number;
  byLevel: Record<string, number>;
  byCategory: Record<string, number>;
}> {
  const data = await loadBookData(book);
  const seed = data?.quiz?.seed ?? [];
  const byLevel: Record<string, number> = {};
  const byCategory: Record<string, number> = {};

  for (const q of seed) {
    byLevel[q.level] = (byLevel[q.level] ?? 0) + 1;
    byCategory[q.category] = (byCategory[q.category] ?? 0) + 1;
  }

  return {
    total: seed.length,
    byLevel,
    byCategory,
  };
}
