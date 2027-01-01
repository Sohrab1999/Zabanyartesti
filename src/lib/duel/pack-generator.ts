import type { BookId } from "@/data/books/types";
import type { QuizQuestionSeed } from "@/data/types";
import { loadBookData } from "@/data/books/registry";
import type { DuelRoomCategory, DuelServerQuestion } from "./room-types";

export const ALL_LESSON_VALUE = -1;

function shuffleList<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function dedupeByText(items: readonly QuizQuestionSeed[]): QuizQuestionSeed[] {
  const seen = new Set<string>();
  const out: QuizQuestionSeed[] = [];
  for (const item of items) {
    const key = item.text.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    if (!Array.isArray(item.options) || item.options.length < 2) continue;
    if (item.answer < 0 || item.answer >= item.options.length) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function toShuffledServerQuestion(
  seed: QuizQuestionSeed,
  idx: number,
  rng: () => number,
): DuelServerQuestion {
  const indexed = seed.options.map((text, origIdx) => ({ text, origIdx }));
  const mixed = shuffleList(indexed, rng);
  const newAnswer = mixed.findIndex((o) => o.origIdx === seed.answer);
  return {
    id: `dq-${idx}-${Math.abs(hashText(seed.text))}`,
    text: seed.text,
    options: mixed.map((o) => o.text),
    answer: newAnswer >= 0 ? newAnswer : 0,
    lesson: seed.lesson,
    category: seed.category,
  };
}

function hashText(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h | 0;
}

export interface BuildPackOptions {
  lesson: number;
  category: DuelRoomCategory;
  rounds: number;
  excludeTexts?: readonly string[];
  rng?: () => number;
}

/**
 * انتخاب و بُر زدن بستهٔ سؤالات دوئل (خالص و قابل تست).
 * در صورت rematch ابتدا سؤالات دیده‌نشده انتخاب می‌شوند تا دور تازه تکراری نباشد.
 */
export function buildDuelPackFromSeeds(
  seeds: readonly QuizQuestionSeed[],
  opts: BuildPackOptions,
): DuelServerQuestion[] {
  const rng = opts.rng ?? Math.random;
  const target = Math.max(3, Math.min(15, Math.floor(opts.rounds || 7)));
  const uniqueAll = dedupeByText(seeds);
  if (uniqueAll.length === 0) return [];

  const byLessonAndCat = uniqueAll.filter(
    (q) =>
      (opts.lesson === ALL_LESSON_VALUE || q.lesson === opts.lesson) &&
      (opts.category === "all" || q.category === opts.category),
  );
  const byLessonOnly =
    byLessonAndCat.length >= target
      ? byLessonAndCat
      : uniqueAll.filter((q) => opts.lesson === ALL_LESSON_VALUE || q.lesson === opts.lesson);
  const pool =
    byLessonAndCat.length >= target
      ? byLessonAndCat
      : byLessonOnly.length >= target
        ? byLessonOnly
        : uniqueAll;

  const excluded = new Set((opts.excludeTexts ?? []).map((t) => t.trim().toLowerCase()));
  const fresh = shuffleList(
    pool.filter((q) => !excluded.has(q.text.trim().toLowerCase())),
    rng,
  );
  const reused = shuffleList(
    pool.filter((q) => excluded.has(q.text.trim().toLowerCase())),
    rng,
  );
  const picked = [...fresh, ...reused].slice(0, Math.min(target, pool.length));
  return picked.map((seed, idx) => toShuffledServerQuestion(seed, idx, rng));
}

/** تولید بستهٔ سؤالات دوئل در سرور بر اساس جزوه، درس و موضوع انتخابی */
export async function generateDuelPack(
  book: BookId,
  opts: Omit<BuildPackOptions, "rng">,
): Promise<DuelServerQuestion[]> {
  const data = await loadBookData(book);
  const seeds = data?.quiz?.seed ?? [];
  return buildDuelPackFromSeeds(seeds, opts);
}

export function normalizeCategory(raw: unknown): DuelRoomCategory {
  if (raw === "vocabulary" || raw === "grammar") return raw;
  return "all";
}

export function normalizeRounds(raw: unknown): number {
  const n = Number(raw);
  if (n === 5 || n === 7 || n === 10) return n;
  return 7;
}

export function normalizeLesson(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return ALL_LESSON_VALUE;
  const int = Math.trunc(n);
  return int >= -1 && int <= 100 ? int : ALL_LESSON_VALUE;
}
