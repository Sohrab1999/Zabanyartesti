import type { BookId, BookMeta } from "@/data/books/types";
import { normalizeSearchText } from "@/lib/search-normalizer";
import type { BookSearchResult, SearchHit } from "@/components/book/global-search-types";
import type { BookIndex } from "@/lib/search-index-builder";

export { buildBookSearchIndex, type BookIndex } from "@/lib/search-index-builder";
export type { BookSearchResult, SearchHit } from "@/components/book/global-search-types";

/** امتیاز تطبیق روی متن نرمال‌شده: ۳ = تطبیق دقیق، ۲ = پیشوند، ۱ = زیررشته، ۰ = عدم تطبیق */
export function rankSearchMatchScore(primary: string, secondary: string, needle: string): number {
  const n = normalizeSearchText(needle);
  if (!n) return 0;
  return rankNormalizedScore(normalizeSearchText(primary), normalizeSearchText(secondary), n);
}

function rankNormalizedScore(p: string, s: string, n: string): number {
  if (p === n || s === n) return 3;
  if (p.startsWith(n) || s.startsWith(n)) return 2;
  if (p.includes(n) || s.includes(n)) return 1;
  return 0;
}

function collectRankedHits<T>(
  items: readonly T[],
  limit: number,
  scoreFn: (item: T) => number,
  toHit: (item: T) => SearchHit,
): SearchHit[] {
  const matches: Array<{ score: number; order: number; hit: SearchHit }> = [];
  items.forEach((item, order) => {
    const score = scoreFn(item);
    if (score > 0) matches.push({ score, order, hit: toHit(item) });
  });
  return matches
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((m) => m.hit);
}

export function executeBookSearch(
  booksMeta: readonly BookMeta[],
  index: ReadonlyMap<BookId, BookIndex | null>,
  rawQuery: string,
  bookIdFilter?: BookId | null,
): { books: BookSearchResult[]; total: number } {
  const needle = normalizeSearchText(rawQuery);
  if (needle.length < 2) return { books: [], total: 0 };

  const vocabLimit = bookIdFilter ? 8 : 4;
  const otherLimit = bookIdFilter ? 6 : 3;
  const targetMeta = bookIdFilter ? booksMeta.filter((b) => b.id === bookIdFilter) : booksMeta;

  const books: BookSearchResult[] = [];
  let total = 0;

  for (const meta of targetMeta) {
    const idx = index.get(meta.id);
    if (!idx) continue;

    const hits: SearchHit[] = [
      ...collectRankedHits(
        idx.vocab,
        vocabLimit,
        (v) => rankNormalizedScore(v.normPrimary, v.normSecondary, needle),
        (v) => ({
          type: "vocab",
          title: v.word,
          subtitle: `${v.meaning} — ${v.label}`,
          view: "vocab",
          targetWord: v.word,
          lesson: v.lesson,
          lessonLabel: v.label,
        }),
      ),
      ...collectRankedHits(
        idx.verbs,
        otherLimit,
        (v) => Math.max(rankNormalizedScore(v.normPrimary, v.normSecondary, needle), rankNormalizedScore(v.normPast, v.normPart, needle)),
        (v) => ({ type: "verb", title: `${v.base} · ${v.past} · ${v.participle}`, subtitle: v.meaning, view: "verbs", targetWord: v.base }),
      ),
      ...collectRankedHits(
        idx.dict,
        otherLimit,
        (d) => rankNormalizedScore(d.normPrimary, d.normSecondary, needle),
        (d) => ({ type: "dict", title: d.word, subtitle: `${d.pos} ${d.phonetic} — ${d.definition.slice(0, 90)}`, view: "dict", targetWord: d.word }),
      ),
      ...collectRankedHits(
        idx.grammar,
        otherLimit,
        (g) => Math.max(rankNormalizedScore(g.normTitle, g.normTitleFa, needle), rankNormalizedScore(g.normSummary, "", needle)),
        (g) => ({ type: "grammar", title: g.titleFa, subtitle: g.title, view: "grammar", refId: g.id, lesson: g.lesson, targetWord: g.title }),
      ),
      ...collectRankedHits(
        idx.texts,
        otherLimit,
        (t) => Math.max(rankNormalizedScore(t.normTitle, t.normTitleFa, needle), rankNormalizedScore(t.normBody, "", needle)),
        (t) => ({
          type: "text",
          title: t.titleFa || t.title,
          subtitle: `${t.refKind === "conversation" ? "مکالمه" : "متن خوانداری"} — ${t.title}`,
          view: "texts",
          refId: t.id,
          refKind: t.refKind,
          lesson: t.lesson,
        }),
      ),
      ...collectRankedHits(
        idx.quiz,
        otherLimit,
        (s) => rankNormalizedScore(s.normPrimary, s.normSecondary, needle),
        (s) => ({ type: "quiz", title: s.text.slice(0, 110), subtitle: s.scope, view: "quiz", lesson: s.lesson }),
      ),
    ];

    if (hits.length > 0) {
      books.push({ id: meta.id, title: meta.gradeLabel, emoji: meta.emoji, gradeLabel: meta.gradeLabel, hits });
      total += hits.length;
    }
  }

  books.sort((a, b) => b.hits.length - a.hits.length);
  return { books, total };
}
