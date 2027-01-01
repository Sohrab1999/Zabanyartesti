import { COLLOCATION_GLOSS_FA } from "./collocation-glosses";
import { resolveWordCefr } from "./cefr-topic-resolver";
import type { CefrLevel, DictSuggestionEntryKind, DictSuggestionItem } from "./types";

export interface PersianSuggestCandidate {
  headword: string;
  meaningFa: string;
  meaningFaNorm: string;
  pos?: string;
  phonetic?: string;
  cefr?: CefrLevel;
  thumbUrl?: string;
  entryKind: DictSuggestionEntryKind;
}

const CEFR_ORDER: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

const SEGMENT_SPLIT_RE = /[،,;؛\/\-–—]+/;
const PAREN_NOTE_RE = /\([^)]*\)/g;
const EN_COL_STOP_WORDS = new Set(["a", "an", "the", "to", "of", "in", "on", "at", "for", "from", "with", "your", "my", "by"]);

/** تشخیص نوع مدخل (واژه، عبارت یا هم‌آیند) برای نمایش و رتبه‌بندی */
export function classifySuggestionEntryKind(
  headword: string,
  pos?: string,
  isCollocation?: boolean,
): DictSuggestionEntryKind {
  if (isCollocation) return "collocation";
  const p = (pos ?? "").toLowerCase();
  if (p.includes("colloc")) return "collocation";
  if (headword.includes(" ") || p.startsWith("phr")) return "phrase";
  return "word";
}

/** نرمال‌سازی سبک فارسی بدون وابستگی چرخه‌ای به local-aggregator-suggest */
export function normFaQuery(raw: string): string {
  return raw
    .replace(/ي|ى/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u200C/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitMeaningSegments(meaningFaNorm: string): string[] {
  return meaningFaNorm
    .replace(PAREN_NOTE_RE, " ")
    .split(SEGMENT_SPLIT_RE)
    .map((seg) => seg.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/**
 * امتیازدهی دقیق جست‌وجوی معکوس فارسی → انگلیسی:
 * ۰: تطبیق دقیق (کامل یا دقیق روی یک معادل) در واژه/عبارت
 * ۱: تطبیق دقیق در هم‌آیند
 * ۲: شروع‌شونده با پرس‌وجو در واژه/عبارت
 * ۳: شروع‌شونده با پرس‌وجو در هم‌آیند
 * ۴: شامل‌بودن یا تطبیق هم‌زمان کل واژه‌های فارسی در واژه/عبارت
 * ۵: شامل‌بودن یا تطبیق هم‌زمان کل واژه‌های فارسی در هم‌آیند
 */
export function scorePersianMatch(
  meaningFaNorm: string,
  targetNorm: string,
  entryKind: DictSuggestionEntryKind,
): number | null {
  if (!meaningFaNorm || !targetNorm) return null;
  const isColloc = entryKind === "collocation";
  const segments = splitMeaningSegments(meaningFaNorm);

  if (meaningFaNorm === targetNorm || segments.some((s) => s === targetNorm)) {
    return isColloc ? 1 : 0;
  }
  if (meaningFaNorm.startsWith(targetNorm) || segments.some((s) => s.startsWith(targetNorm))) {
    return isColloc ? 3 : 2;
  }
  if (meaningFaNorm.includes(targetNorm)) {
    return isColloc ? 5 : 4;
  }

  const tokens = targetNorm.split(" ").filter((t) => t.length >= 2);
  if (tokens.length >= 2 && tokens.every((t) => meaningFaNorm.includes(t))) {
    return isColloc ? 5 : 4;
  }
  return null;
}

/** رتبه‌بندی قطعی پیشنهادهای فارسی (تطبیق دقیق ← شروع‌شونده ← عبارت/هم‌آیند + سطح CEFR) */
export function rankPersianSuggestions(
  candidates: readonly PersianSuggestCandidate[],
  rawQuery: string,
  limit = 8,
): DictSuggestionItem[] {
  const target = normFaQuery(rawQuery);
  if (!target) return [];

  const bestByHead = new Map<string, { cand: PersianSuggestCandidate; rank: number }>();

  for (const cand of candidates) {
    const rank = scorePersianMatch(cand.meaningFaNorm, target, cand.entryKind);
    if (rank === null) continue;
    const key = cand.headword.toLowerCase();
    const prev = bestByHead.get(key);
    if (!prev || rank < prev.rank || (rank === prev.rank && !prev.cand.cefr && cand.cefr)) {
      bestByHead.set(key, { cand, rank });
    }
  }

  return [...bestByHead.values()]
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      const ca = a.cand.cefr ? CEFR_ORDER[a.cand.cefr] : 9;
      const cb = b.cand.cefr ? CEFR_ORDER[b.cand.cefr] : 9;
      if (ca !== cb) return ca - cb;
      return a.cand.headword.length - b.cand.headword.length;
    })
    .slice(0, limit)
    .map(({ cand }) => ({
      headword: cand.headword,
      meaningFa: cand.meaningFa,
      pos: cand.pos,
      phonetic: cand.phonetic,
      cefr: cand.cefr,
      thumbUrl: cand.thumbUrl,
      matchKind: "persian",
      entryKind: cand.entryKind,
    }));
}

/** ساخت سریع نامزدهای هم‌آیند دوزبانه از بانک COLLOCATION_GLOSS_FA بدون سربار Cold Start */
export function buildStaticCollocationCandidates(
  lookupCefr?: (word: string) => CefrLevel | undefined,
): PersianSuggestCandidate[] {
  const out: PersianSuggestCandidate[] = [];
  for (const [phrase, meaningFa] of Object.entries(COLLOCATION_GLOSS_FA)) {
    const words = phrase.split(/\s+/).filter((w) => w.length >= 2 && !EN_COL_STOP_WORDS.has(w));
    const anchor = [...words].sort((a, b) => b.length - a.length)[0];
    const cefr =
      lookupCefr?.(phrase) ??
      (anchor ? lookupCefr?.(anchor) : undefined) ??
      resolveWordCefr(phrase, "collocations");
    out.push({
      headword: phrase,
      meaningFa,
      meaningFaNorm: normFaQuery(meaningFa),
      pos: "colloc.",
      cefr,
      entryKind: "collocation",
    });
  }
  return out;
}
