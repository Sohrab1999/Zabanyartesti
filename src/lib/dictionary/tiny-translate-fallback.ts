/**
 * مسیر پشتیبان ۳لایهٔ TinyTranslate، تشخیص جملهٔ آزاد و حفظ امن تگ <b> روی واژهٔ هدف.
 * زنجیرهٔ اولویت: ۱) بانک ۱۱ کتاب ← ۲) کش/هوش مصنوعی سرور ← ۳) مترجم آفلاین TinyTranslate.
 */

import type { UniversalDictEntry } from "./types";
import type { TinyTranslateLang } from "./tiny-translate-protocol";

export const OFFLINE_TRANSLATE_BADGE_LABEL = "ترجمهٔ آفلاین (TinyTranslate)";
export type TranslationOrigin = "book-bank" | "cache-ai" | "tinytranslate";

export interface FreeSentenceTranslation {
  sourceText: string; translatedText: string; srcLang: TinyTranslateLang; tgtLang: TinyTranslateLang; origin: "tinytranslate";
}
export interface BoldTextSegment { text: string; bold: boolean; }

const PERSIAN_RE = /[\u0600-\u06FF]/;
const SENTENCE_PUNCT_RE = /[.?!؟،,;:]$/;
export const detectQueryLanguage = (text: string): TinyTranslateLang => (PERSIAN_RE.test(text) ? "fa" : "en");

/** تشخیص جملهٔ آزاد (در برابر تک‌واژه یا هم‌آیند ۲–۳ کلمه‌ای) */
export function isFreeSentenceQuery(raw: string): boolean {
  const clean = raw.trim().replace(/\s+/g, " ");
  if (!clean) return false;
  const words = clean.split(" ").filter(Boolean);
  if (words.length >= 4) return true;
  return words.length >= 3 && (SENTENCE_PUNCT_RE.test(clean) || clean.length >= 42);
}

/** قرار دادن تگ <b> دور واژهٔ هدف پیش از ارسال به TinyTranslate (مدل <b> را بومی حفظ می‌کند) */
export function wrapTargetWordWithBold(sentence: string, headword: string): string {
  const cleanSent = sentence.trim();
  const cleanHead = headword.trim();
  if (!cleanSent || !cleanHead || cleanSent.includes("<b>")) return cleanSent;
  const stem = cleanHead.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return cleanSent.replace(new RegExp(`\\b(${stem}(?:s|es|ed|ing|d)?)\\b`, "i"), "<b>$1</b>");
}

/** پارس امن تگ‌های <b>...</b> بدون هیچ HTML خام یا خطر XSS */
export function parseSafeBoldSegments(raw: string): BoldTextSegment[] {
  if (!raw) return [];
  const segments: BoldTextSegment[] = [];
  const re = /<b>([\s\S]*?)<\/b>/gi;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      const plain = raw.slice(lastIdx, match.index).replace(/<\/?[^>]+>/g, "");
      if (plain) segments.push({ text: plain, bold: false });
    }
    const inner = match[1].replace(/<\/?[^>]+>/g, "");
    if (inner) segments.push({ text: inner, bold: true });
    lastIdx = re.lastIndex;
  }
  if (lastIdx < raw.length) {
    const tail = raw.slice(lastIdx).replace(/<\/?[^>]+>/g, "");
    if (tail) segments.push({ text: tail, bold: false });
  }
  return segments;
}

export function stripBoldTags(raw: string): string { return raw.replace(/<\/?b>/gi, "").trim(); }

/** ساخت مدخل دیکشنری شفاف در حالت قطع اینترنت یا اتمام سهمیه با برچسب TinyTranslate */
export function buildOfflineFallbackEntry(query: string, translatedText: string, srcLang: TinyTranslateLang): UniversalDictEntry {
  const cleanQuery = query.trim();
  const cleanTrans = stripBoldTags(translatedText);
  const isFaToEn = srcLang === "fa";
  const headword = isFaToEn ? cleanTrans || cleanQuery : cleanQuery;
  return {
    headword,
    normalizedKey: headword.toLowerCase(),
    senses: [{ pos: "expression", meaningFa: isFaToEn ? cleanQuery : cleanTrans, contextHintFa: OFFLINE_TRANSLATE_BADGE_LABEL, examples: [] }],
    synonyms: [], antonyms: [], collocations: [], wordFamily: [], bookOccurrences: [],
    source: "fallback",
  };
}

export interface ExampleFallbackDeps {
  sentence: string; headword: string; bookFa?: string; isOnline?: boolean; isOfflineReady: boolean;
  fetchServerTranslation: () => Promise<{ ok: boolean; fa?: string; error?: string }>;
  translateOffline: (text: string, src: TinyTranslateLang, tgt: TinyTranslateLang) => Promise<string>;
}

export type ExampleFallbackResult =
  | { ok: true; fa: string; origin: TranslationOrigin }
  | { ok: false; errorFa: string; suggestEnableOffline: boolean };

/** زنجیرهٔ ۳لایهٔ ترجمهٔ مثال: ۱) بانک ۱۱ کتاب ← ۲) کش/AI سرور ← ۳) TinyTranslate آفلاین با حفظ <b> */
export async function resolveExampleTranslationWithFallback(deps: ExampleFallbackDeps): Promise<ExampleFallbackResult> {
  if (deps.bookFa?.trim()) return { ok: true, fa: deps.bookFa.trim(), origin: "book-bank" };

  let serverError: string | undefined;
  if (deps.isOnline !== false) {
    try {
      const server = await deps.fetchServerTranslation();
      if (server.ok && server.fa?.trim()) return { ok: true, fa: server.fa.trim(), origin: "cache-ai" };
      serverError = server.error;
    } catch {
      serverError = "خطا در ارتباط با سرور برای ترجمهٔ جمله.";
    }
  }

  if (deps.isOfflineReady) {
    try {
      const tagged = wrapTargetWordWithBold(deps.sentence, deps.headword);
      const offlineFa = (await deps.translateOffline(tagged, "en", "fa")).trim();
      if (offlineFa) return { ok: true, fa: offlineFa, origin: "tinytranslate" };
    } catch { /* fallback error below */ }
  }

  return {
    ok: false,
    errorFa: serverError ?? "برای ترجمهٔ آفلاین این جمله، مترجم آفلاین (TinyTranslate) را در نوار بالا فعال کنید.",
    suggestEnableOffline: !deps.isOfflineReady,
  };
}

export interface LookupFallbackDeps {
  query: string; isOnline?: boolean; isOfflineReady: boolean;
  fetchBookEntry: () => Promise<UniversalDictEntry | null>;
  lookupOfflineBookEntry?: () => Promise<UniversalDictEntry | null>;
  fetchAiOrCacheEntry: () => Promise<{ ok: boolean; entry?: UniversalDictEntry; fallback?: boolean; error?: string }>;
  translateOffline: (text: string, src: TinyTranslateLang, tgt: TinyTranslateLang) => Promise<string>;
}

export type LookupFallbackResult =
  | { kind: "entry"; entry: UniversalDictEntry; origin: TranslationOrigin; isFallbackEnrich: boolean }
  | { kind: "sentence"; sentence: FreeSentenceTranslation }
  | { kind: "error"; errorMsg: string };

/** زنجیرهٔ ۳لایهٔ جست‌وجوی دیکشنری: ۱) بانک ۱۱ کتاب (آنلاین/آفلاین) ← ۲) کش/AI ← ۳) TinyTranslate آفلاین */
export async function resolveLookupWithOfflineFallback(deps: LookupFallbackDeps): Promise<LookupFallbackResult> {
  const q = deps.query.trim();
  const srcLang = detectQueryLanguage(q);
  const tgtLang: TinyTranslateLang = srcLang === "fa" ? "en" : "fa";
  const isSentence = isFreeSentenceQuery(q);
  let onlineBookFailed = false;
  if (deps.isOnline !== false) {
    try {
      const bookEntry = await deps.fetchBookEntry();
      if (bookEntry) return { kind: "entry", entry: bookEntry, origin: "book-bank", isFallbackEnrich: false };
    } catch { onlineBookFailed = true; }
  }
  if ((deps.isOnline === false || onlineBookFailed) && deps.lookupOfflineBookEntry && !isSentence) {
    try {
      const offlineBook = await deps.lookupOfflineBookEntry();
      if (offlineBook) return { kind: "entry", entry: offlineBook, origin: "book-bank", isFallbackEnrich: false };
    } catch { /* fallback below */ }
  }

  if (isSentence && deps.isOfflineReady) {
    try {
      const translated = (await deps.translateOffline(q, srcLang, tgtLang)).trim();
      if (translated) {
        return { kind: "sentence", sentence: { sourceText: q, translatedText: translated, srcLang, tgtLang, origin: "tinytranslate" } };
      }
    } catch { /* continue */ }
  }

  let serverError: string | undefined;
  if (deps.isOnline !== false && !isSentence) {
    try {
      const ai = await deps.fetchAiOrCacheEntry();
      if (ai.ok && ai.entry && (!ai.fallback || !deps.isOfflineReady)) {
        return { kind: "entry", entry: ai.entry, origin: "cache-ai", isFallbackEnrich: Boolean(ai.fallback) };
      }
      serverError = ai.error;
    } catch {
      serverError = "خطا در ارتباط با سرویس دیکشنری.";
    }
  }

  if (deps.isOfflineReady) {
    try {
      const translated = (await deps.translateOffline(q, srcLang, tgtLang)).trim();
      if (translated) {
        return isSentence
          ? { kind: "sentence", sentence: { sourceText: q, translatedText: translated, srcLang, tgtLang, origin: "tinytranslate" } }
          : { kind: "entry", entry: buildOfflineFallbackEntry(q, translated, srcLang), origin: "tinytranslate", isFallbackEnrich: true };
      }
    } catch { /* error below */ }
  }

  return {
    kind: "error",
    errorMsg: isSentence
      ? "برای ترجمهٔ آفلاین جملات دلخواه، ابتدا «مترجم آفلاین» را در نوار بالای دیکشنری فعال کنید."
      : serverError ?? "مدخلی برای این واژه یافت نشد.",
  };
}
