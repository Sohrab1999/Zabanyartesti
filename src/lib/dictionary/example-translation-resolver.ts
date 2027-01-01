import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import type { Conversation, GrammarLesson, Reading } from "@/data/types";
import { collectBookBilingualCorpus, normalizeExampleKey } from "./bilingual-corpus";

/** ساختار حداقلی یک کتاب (یا منبع بازی) برای استخراج ترجمهٔ فارسی مثال‌های درون‌متنی */
export interface PartialBookForExamples {
  info?: { title?: string };
  readings?: ReadonlyArray<{
    lesson: number;
    paragraphs: ReadonlyArray<{ en: string; fa?: string }>;
    exercise?: {
      items: ReadonlyArray<{ en: string; fa?: string; answerEn?: string; answerFa?: string }>;
    };
  }>;
  conversations?: ReadonlyArray<{
    id?: string;
    lesson: number;
    intro?: { en: string; fa?: string };
    lines: ReadonlyArray<{ en: string; fa?: string }>;
  }>;
  grammar?: {
    lessons?: ReadonlyArray<{
      lesson: number;
      blocks?: ReadonlyArray<{ items?: ReadonlyArray<{ en: string; fa?: string }> }>;
    }>;
  };
}

const bookFaCache = new WeakMap<object, Map<string, string>>();

/** ساخت و کش‌کردن نقشهٔ آنی (O(1)) ترجمهٔ جمله‌های دوزبانهٔ یک کتاب با WeakMap بدون نشت حافظه */
export function buildBookExampleFaMap(book: PartialBookForExamples): Map<string, string> {
  const cached = bookFaCache.get(book);
  if (cached) return cached;

  const readings = (book.readings ?? []) as unknown as Reading[];
  const conversations = (book.conversations ?? []).map((c) => ({
    ...c,
    id: c.id ?? "",
  })) as unknown as Conversation[];
  const grammarLessons = (book.grammar?.lessons ?? []) as unknown as GrammarLesson[];

  const { exactFaByNorm } = collectBookBilingualCorpus([
    { title: book.info?.title ?? "", readings, conversations, grammarLessons },
  ]);

  const out = new Map<string, string>();
  for (const [norm, rec] of exactFaByNorm) {
    if (rec.fa) out.set(norm, rec.fa);
  }
  bookFaCache.set(book, out);
  return out;
}

/**
 * بازیابی یکپارچهٔ ترجمهٔ فارسی یک مثال انگلیسی:
 * ۱) ابتدا از خزانهٔ آفلاین (۱٬۰۸۹ جملهٔ یکتا، O(1))
 * ۲) در صورت وجود کتاب فعال، از پیکرهٔ دوزبانهٔ کش‌شدهٔ همان کتاب (ریدینگ، مکالمه، تمرین و گرامر)
 */
export function resolveAnyExampleFa(
  en: string | undefined | null,
  book?: PartialBookForExamples | null,
): string | undefined {
  if (!en) return undefined;
  const fromVault = resolveExampleTranslationFa(en);
  if (fromVault) return fromVault;
  if (!book) return undefined;
  const norm = normalizeExampleKey(en);
  if (!norm) return undefined;
  return buildBookExampleFaMap(book).get(norm);
}
