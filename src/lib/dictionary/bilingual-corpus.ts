import type { Conversation, GrammarLesson, Reading } from "@/data/types";
import { normalizeFaDisplay } from "./local-aggregator-suggest";

export interface BookEnrichmentSource {
  title: string;
  readings: Reading[];
  conversations?: Conversation[];
  grammarLessons?: GrammarLesson[];
}

export interface BilingualSentenceRecord {
  en: string;
  fa?: string;
  sourceLabel: string;
  normEn: string;
  tokens: Set<string>;
  /** اولویت منبع برای انتخاب مثال واضح‌تر (مکالمه و تمرین و گرامر ۱به‌۱ هستند) */
  priority: number;
}

const TOKEN_RE = /[a-z]+(?:[-'][a-z]+)*/g;
const MIN_CORPUS_EN_LEN = 10;
const MAX_CORPUS_EN_LEN = 420;
const ABBR_DOT_SENTINEL = "\uE000";
const ELLIPSIS_SENTINEL = "\uE001";

const EN_ABBR_RE =
  /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|St|Jr|Sr|vs|etc|No|Fig|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\./gi;
const EN_MULTI_DOT_ABBR_RE = /\b(?:a\.m\.|p\.m\.|e\.g\.|i\.e\.|U\.S\.A\.|U\.S\.|U\.K\.)/gi;
const EN_INITIAL_RE = /\b([A-Z])\.(?=\s+[A-Z])/g;

const lessonLabelOf = (lesson: number) =>
  lesson === 0 ? "مرور پایه" : `درس ${lesson.toLocaleString("fa-IR")}`;

/** کلید نرمال‌شده برای تطبیق دقیق و حذف مثال‌های تکراری صرف‌نظر از علائم نگارشی و حروف بزرگ */
export function normalizeExampleKey(en: string): string {
  return en
    .toLowerCase()
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^a-z0-9'\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** تقسیم جملهٔ انگلیسی با مقاومت کامل در برابر اختصارها (Mr., Mrs., Dr., a.m., L. A. Hill) و نقل‌قول‌ها */
export function splitEnglishSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const shielded = cleaned
    .replace(/\.\.\./g, ELLIPSIS_SENTINEL)
    .replace(EN_MULTI_DOT_ABBR_RE, (m) => m.replace(/\./g, ABBR_DOT_SENTINEL))
    .replace(EN_ABBR_RE, (m) => m.replace(/\./g, ABBR_DOT_SENTINEL))
    .replace(EN_INITIAL_RE, `$1${ABBR_DOT_SENTINEL}`);

  const parts = shielded
    .split(new RegExp(`(?<=[.!?]["”'’)]?|${ELLIPSIS_SENTINEL})\\s+(?=[A-Z0-9"“'‘(])`))
    .map((s) => s.replaceAll(ABBR_DOT_SENTINEL, ".").replaceAll(ELLIPSIS_SENTINEL, "...").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [cleaned];
}

/** تقسیم جملهٔ فارسی با پشتیبانی از علائم سجاوندی، نقل‌قول و گزینهٔ تفکیک با نقطه‌ویرگول */
export function splitPersianSentences(text: string, splitSemicolon = false): string[] {
  const norm = normalizeFaDisplay(text);
  if (!norm) return [];
  const shielded = norm.replace(/\.\.\./g, ELLIPSIS_SENTINEL);
  const punct = splitSemicolon ? "[.!؟…؛]" : "[.!؟…]";
  const parts = shielded
    .split(new RegExp(`(?<=(?:${punct}|${ELLIPSIS_SENTINEL})[»"”'’)]?)\\s+`))
    .map((s) => s.replaceAll(ELLIPSIS_SENTINEL, "...").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [norm];
}

/** هم‌ترازی مقاوم جملات یک پاراگراف دوزبانه (بدون جفت‌سازی غلط) */
export function alignParagraphSentences(en: string, fa?: string): Array<{ en: string; fa?: string }> {
  const enSents = splitEnglishSentences(en);
  if (enSents.length === 0) return [];
  const faNorm = fa ? normalizeFaDisplay(fa) : "";
  if (!faNorm) return enSents.map((s) => ({ en: s }));
  if (enSents.length === 1) return [{ en: enSents[0]!, fa: faNorm }];

  let faSents = splitPersianSentences(faNorm, false);
  if (faSents.length !== enSents.length && faNorm.includes("؛")) {
    const semiSents = splitPersianSentences(faNorm, true);
    if (semiSents.length === enSents.length) faSents = semiSents;
  }

  const exact = faSents.length === enSents.length;
  return enSents.map((s, i) => ({ en: s, fa: exact ? faSents[i] : undefined }));
}

function trimUnmatchedQuotes(en: string, fa?: string): { en: string; fa?: string } {
  let cleanEn = en;
  if (cleanEn.endsWith("'") && !cleanEn.includes(" '") && !cleanEn.startsWith("'")) cleanEn = cleanEn.slice(0, -1).trim();
  if (cleanEn.startsWith("'") && !cleanEn.slice(1).includes("'")) cleanEn = cleanEn.slice(1).trim();
  if (cleanEn.endsWith('"') && (cleanEn.match(/"/g)?.length ?? 0) === 1) cleanEn = cleanEn.slice(0, -1).trim();
  if (cleanEn.startsWith('"') && (cleanEn.match(/"/g)?.length ?? 0) === 1) cleanEn = cleanEn.slice(1).trim();

  let cleanFa = fa;
  if (cleanFa) {
    if (cleanFa.endsWith("»") && !cleanFa.includes("«")) cleanFa = cleanFa.slice(0, -1).trim();
    if (cleanFa.startsWith("«") && !cleanFa.includes("»")) cleanFa = cleanFa.slice(1).trim();
  }
  return { en: cleanEn, fa: cleanFa };
}

function makeRecord(
  enRaw: string,
  faRaw: string | undefined,
  sourceLabel: string,
  priority: number,
): BilingualSentenceRecord | null {
  const raw = enRaw.replace(/\s+/g, " ").trim();
  if (!raw || raw.includes("____") || raw.includes("___") || /^[-•*–—]\s/.test(raw)) return null;
  const faInit = faRaw ? normalizeFaDisplay(faRaw) : undefined;
  const { en, fa } = trimUnmatchedQuotes(raw, faInit);
  const normEn = normalizeExampleKey(en);
  if (!normEn) return null;
  const tokens = new Set<string>();
  for (const rawTok of en.toLowerCase().match(TOKEN_RE) ?? []) {
    tokens.add(rawTok);
    if (rawTok.includes("-")) for (const part of rawTok.split("-")) if (part.length >= 2) tokens.add(part);
  }
  return { en, fa: fa || undefined, sourceLabel, normEn, tokens, priority };
}

/** استخراج یکپارچهٔ تمام جفت‌جمله‌های دوزبانه از ریدینگ، مکالمهٔ اصیل، تمرین درک مطلب و گرامر کتاب‌ها */
export function collectBookBilingualCorpus(books: BookEnrichmentSource[]): {
  indexable: BilingualSentenceRecord[];
  exactFaByNorm: Map<string, { fa: string; sourceLabel: string }>;
} {
  const indexable: BilingualSentenceRecord[] = [];
  const exactFaByNorm = new Map<string, { fa: string; sourceLabel: string }>();

  const register = (enRaw: string, faRaw: string | undefined, sourceLabel: string, priority: number) => {
    const rec = makeRecord(enRaw, faRaw, sourceLabel, priority);
    if (!rec) return;
    if (rec.fa && !exactFaByNorm.has(rec.normEn)) {
      exactFaByNorm.set(rec.normEn, { fa: rec.fa, sourceLabel: rec.sourceLabel });
    }
    if (rec.tokens.size >= 2 && rec.en.length >= MIN_CORPUS_EN_LEN && rec.en.length <= MAX_CORPUS_EN_LEN) {
      indexable.push(rec);
    }
  };

  for (const book of books) {
    for (const conv of book.conversations ?? []) {
      if (conv.id.startsWith("synth-")) continue;
      const label = `${book.title} · مکالمه ${lessonLabelOf(conv.lesson)}`;
      if (conv.intro) {
        for (const pair of alignParagraphSentences(conv.intro.en, conv.intro.fa)) {
          register(pair.en, pair.fa, label, 3);
        }
      }
      for (const line of conv.lines) {
        const pairs = alignParagraphSentences(line.en, line.fa);
        const allAligned = pairs.length > 0 && pairs.every((p) => Boolean(p.fa));
        if (allAligned) {
          for (const pair of pairs) register(pair.en, pair.fa, label, 4);
        } else {
          register(line.en, line.fa, label, 3);
        }
      }
    }

    for (const reading of book.readings) {
      const label = `${book.title} · ${lessonLabelOf(reading.lesson)}`;
      for (const para of reading.paragraphs) {
        const pairs = alignParagraphSentences(para.en, para.fa);
        for (const pair of pairs) register(pair.en, pair.fa, label, 3);
        if (para.fa && pairs.some((p) => !p.fa) && para.en.trim().length <= MAX_CORPUS_EN_LEN) {
          register(para.en, para.fa, label, 1);
        }
      }
      if (reading.exercise) {
        const exLabel = `${book.title} · تمرین ${lessonLabelOf(reading.lesson)}`;
        for (const item of reading.exercise.items) {
          register(item.en, item.fa, exLabel, 2);
          register(item.answerEn, item.answerFa, exLabel, 3);
        }
      }
    }

    for (const gram of book.grammarLessons ?? []) {
      const label = `${book.title} · گرامر ${lessonLabelOf(gram.lesson)}`;
      for (const blk of gram.blocks ?? []) {
        for (const item of blk.items ?? []) {
          register(item.en, item.fa, label, 4);
        }
      }
    }
  }

  return { indexable, exactFaByNorm };
}
