import {
  OFFLINE_TRANSLATE_BADGE_LABEL,
  parseSafeBoldSegments,
  stripBoldTags,
  wrapTargetWordWithBold,
  type BoldTextSegment,
} from "./tiny-translate-fallback";
import type { TinyTranslateLang } from "./tiny-translate-protocol";

export interface ActiveReadingSentence {
  en: string;
  spanStart?: number;
  spanEnd?: number;
}

const ABBR_MASK = /(Mr|Mrs|Ms|Dr|Prof|St|vs|etc|e\.g|i\.e|a\.m|p\.m)\./gi;

function splitReadingSentences(raw: string): string[] {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const masked = clean.replace(ABBR_MASK, "$1\u0000");
  return masked
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\u0000/g, ".").trim())
    .filter((s) => s.length >= 6);
}

function escapeRe(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** استخراج دقیق جملهٔ فعال حاوی واژهٔ انتخاب‌شده از پاراگراف ریدینگ (بدون تماس شبکه) */
export function extractActiveReadingSentence(
  sourceText: string | undefined,
  targetWords: readonly (string | undefined)[],
): ActiveReadingSentence | null {
  if (!sourceText) return null;
  const sentences = splitReadingSentences(sourceText);
  if (sentences.length === 0) return null;

  const candidates = targetWords
    .map((w) => (w ?? "").trim())
    .filter((w) => w.length >= 2);

  for (const target of candidates) {
    const exactRe = new RegExp(`\\b${escapeRe(target)}\\b`, "i");
    for (const sentence of sentences) {
      if (sentence.length > 260) continue;
      const match = exactRe.exec(sentence);
      if (match && match.index !== undefined) {
        return { en: sentence, spanStart: match.index, spanEnd: match.index + match[0].length };
      }
    }
  }

  for (const target of candidates) {
    const stemRe = new RegExp(`\\b${escapeRe(target)}(?:s|es|ed|ing|d|er|est)?\\b`, "i");
    for (const sentence of sentences) {
      if (sentence.length > 260) continue;
      const match = stemRe.exec(sentence);
      if (match && match.index !== undefined) {
        return { en: sentence, spanStart: match.index, spanEnd: match.index + match[0].length };
      }
    }
  }

  const first = sentences[0];
  return first && first.length <= 240 ? { en: first } : null;
}

export interface PopupOfflineMeaningDeps {
  word: string;
  isOfflineReady: boolean;
  isSupported?: boolean;
  translateOffline: (text: string, src: TinyTranslateLang, tgt: TinyTranslateLang) => Promise<string>;
}

export type PopupOfflineMeaningResult =
  | { ok: true; meaningFa: string; origin: "tinytranslate"; badgeLabel: string }
  | { ok: false; canDownloadOffline: boolean };

/** پشتیبان ترجمهٔ آفلاین تک‌واژه در پاپ‌آپ ریدینگ هنگام نبود معنی در کتاب و هسته */
export async function resolvePopupOfflineMeaning(
  deps: PopupOfflineMeaningDeps,
): Promise<PopupOfflineMeaningResult> {
  const clean = deps.word.trim();
  if (!clean) return { ok: false, canDownloadOffline: false };
  if (!deps.isOfflineReady) {
    return { ok: false, canDownloadOffline: deps.isSupported !== false };
  }
  try {
    const raw = await deps.translateOffline(clean, "en", "fa");
    const meaningFa = stripBoldTags(raw);
    if (meaningFa) {
      return { ok: true, meaningFa, origin: "tinytranslate", badgeLabel: OFFLINE_TRANSLATE_BADGE_LABEL };
    }
  } catch { /* fallback below */ }
  return { ok: false, canDownloadOffline: false };
}

export interface PopupOfflineSentenceDeps {
  sentence: string;
  headword: string;
  isOfflineReady: boolean;
  translateOffline: (text: string, src: TinyTranslateLang, tgt: TinyTranslateLang) => Promise<string>;
}

export type PopupOfflineSentenceResult =
  | { ok: true; faPlain: string; segments: BoldTextSegment[]; badgeLabel: string }
  | { ok: false };

/** ترجمهٔ آفلاین جملهٔ فعال ریدینگ با حفظ امن تگ <b> روی واژهٔ هدف */
export async function resolvePopupOfflineSentenceFa(
  deps: PopupOfflineSentenceDeps,
): Promise<PopupOfflineSentenceResult> {
  if (!deps.isOfflineReady || !deps.sentence.trim()) return { ok: false };
  try {
    const tagged = wrapTargetWordWithBold(deps.sentence, deps.headword);
    const rawFa = (await deps.translateOffline(tagged, "en", "fa")).trim();
    const faPlain = stripBoldTags(rawFa);
    if (!faPlain) return { ok: false };
    return {
      ok: true,
      faPlain,
      segments: parseSafeBoldSegments(rawFa),
      badgeLabel: OFFLINE_TRANSLATE_BADGE_LABEL,
    };
  } catch {
    return { ok: false };
  }
}
