import type { DictSuggestionItem } from "./types";

export type VoiceLookupLang = "en-US" | "fa-IR";

export interface VoiceLangMeta {
  code: VoiceLookupLang;
  shortLabel: string;
  labelFa: string;
  listeningHintFa: string;
}

export const VOICE_LANG_META: Record<VoiceLookupLang, VoiceLangMeta> = {
  "en-US": {
    code: "en-US",
    shortLabel: "EN",
    labelFa: "گفتار انگلیسی",
    listeningHintFa: "در حال گوش دادن (انگلیسی)… واژه یا عبارت را بگویید",
  },
  "fa-IR": {
    code: "fa-IR",
    shortLabel: "FA",
    labelFa: "گفتار فارسی",
    listeningHintFa: "در حال گوش دادن (فارسی)… معنی فارسی واژه را بگویید",
  },
};

export type VoiceSuggestFn = (query: string, limit?: number) => Promise<DictSuggestionItem[]>;

export interface VoiceLookupResolution {
  ok: boolean;
  raw: string;
  normalized: string;
  lang: VoiceLookupLang;
  suggestions: DictSuggestionItem[];
  autoSelectWord: string | null;
  noticeFa: string | null;
}

const EN_FILLER_PREFIX_RE = /^(?:word|spell|spelling|meaning of|what is|define|search for|look up)\s+/i;
const FA_FILLER_PREFIX_RE = /^(?:کلمه|واژه|معنی|ترجمه|جستجو|جست‌وجو)\s+/;
const LEADING_TRAILING_PUNCT_RE = /^[\s"'«»“”.,!?؟،;:()[\]{}\-–—]+|[\s"'«»“”.,!?؟،;:()[\]{}\-–—]+$/g;
const EN_STOP_WORDS = new Set(["a", "an", "the", "to", "of", "in", "on", "for", "please", "word", "is", "mean"]);

/** پاک‌سازی و نرمال‌سازی متن خروجی گفتار (انگلیسی یا فارسی) برای جست‌وجوی دقیق و فازی */
export function normalizeVoiceTranscript(raw: string, lang: VoiceLookupLang): string {
  let clean = raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200C]+/g, " ")
    .replace(LEADING_TRAILING_PUNCT_RE, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return "";

  if (lang === "en-US") {
    clean = clean.replace(EN_FILLER_PREFIX_RE, "").replace(LEADING_TRAILING_PUNCT_RE, "").trim();
  } else {
    clean = clean.replace(FA_FILLER_PREFIX_RE, "").replace(LEADING_TRAILING_PUNCT_RE, "").trim();
  }

  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length > 5) clean = tokens.slice(0, 5).join(" ");
  return clean;
}

/** تبدیل کد خطای Web Speech API یا نبود پشتیبانی مرورگر به پیام فارسی روشن */
export function formatVoiceLookupErrorFa(errOrCode: unknown): string {
  const raw =
    typeof errOrCode === "string"
      ? errOrCode
      : errOrCode instanceof Error
        ? `${errOrCode.name} ${errOrCode.message}`
        : "";
  const lower = raw.toLowerCase();

  if (lower.includes("unsupported")) {
    return "مرورگر فعلی از جست‌وجوی صوتی پشتیبانی نمی‌کند؛ می‌توانید واژه را تایپ کنید.";
  }
  if (lower.includes("not-allowed") || lower.includes("service-not-allowed") || lower.includes("permission")) {
    return "دسترسی میکروفون مسدود است؛ از تنظیمات مرورگر اجازهٔ میکروفون را فعال کنید.";
  }
  if (lower.includes("audio-capture") || lower.includes("notfound") || lower.includes("no-device")) {
    return "میکروفون متصل یافت نشد؛ اتصال میکروفون دستگاه را بررسی کنید.";
  }
  if (lower.includes("network")) {
    return "خطای شبکه در تشخیص گفتار؛ اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.";
  }
  if (lower.includes("no-speech") || lower.includes("aborted")) {
    return "صدایی شنیده نشد؛ نزدیک میکروفون واضح صحبت کنید و دوباره بزنید.";
  }
  return "تشخیص گفتار ناموفق بود؛ لطفاً واضح‌تر بگویید یا واژه را تایپ کنید.";
}

/**
 * اتصال خروجی گفتار به موتور پیشنهاددهندهٔ دیکشنری (تطبیق دقیق، پیشوندی، فارسی و فازی).
 * در صورت تطبیق دقیق انگلیسی، مدخل را مستقیم باز می‌کند؛ در غیر این صورت نزدیک‌ترین پیشنهادها را نمایش می‌دهد.
 */
export async function resolveVoiceLookupTranscript(
  rawTranscript: string,
  lang: VoiceLookupLang,
  suggestFn: VoiceSuggestFn,
  limit = 8,
): Promise<VoiceLookupResolution> {
  const normalized = normalizeVoiceTranscript(rawTranscript, lang);
  if (!normalized || normalized.length < 2) {
    return {
      ok: false,
      raw: rawTranscript,
      normalized,
      lang,
      suggestions: [],
      autoSelectWord: null,
      noticeFa: formatVoiceLookupErrorFa("no-speech"),
    };
  }

  let suggestions = await suggestFn(normalized, limit);
  let effectiveQuery = normalized;

  // اگر عبارت گفتاری چندکلمه‌ای هیچ پیشنهادی نداد، بلندترین واژهٔ محتوایی آن را با جست‌وجوی فازی می‌سنجیم
  if (suggestions.length === 0 && normalized.includes(" ")) {
    const words = normalized
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !EN_STOP_WORDS.has(w.toLowerCase()))
      .sort((a, b) => b.length - a.length);
    for (const candidate of words.slice(0, 2)) {
      const hit = await suggestFn(candidate, limit);
      if (hit.length > 0) {
        suggestions = hit;
        effectiveQuery = candidate;
        break;
      }
    }
  }

  const top = suggestions[0];
  const isExactEn =
    lang === "en-US" &&
    Boolean(top) &&
    (top.matchKind === "exact" || top.headword.toLowerCase() === effectiveQuery.toLowerCase());

  if (isExactEn && top) {
    return {
      ok: true,
      raw: rawTranscript,
      normalized: top.headword,
      lang,
      suggestions,
      autoSelectWord: top.headword,
      noticeFa: null,
    };
  }

  if (suggestions.length > 0) {
    const hint =
      top?.matchKind === "fuzzy"
        ? `نزدیک‌ترین مدخل‌ها برای «${effectiveQuery}» پیشنهاد شد؛ یکی را انتخاب کنید.`
        : `پیشنهادهای مرتبط با «${effectiveQuery}» آماده است؛ یکی را انتخاب کنید.`;
    return {
      ok: true,
      raw: rawTranscript,
      normalized: effectiveQuery,
      lang,
      suggestions,
      autoSelectWord: null,
      noticeFa: hint,
    };
  }

  return {
    ok: false,
    raw: rawTranscript,
    normalized: effectiveQuery,
    lang,
    suggestions: [],
    autoSelectWord: null,
    noticeFa: `مدخلی نزدیک به «${effectiveQuery}» یافت نشد؛ می‌توانید جست‌وجوی جامع را بزنید یا دوباره بگویید.`,
  };
}
