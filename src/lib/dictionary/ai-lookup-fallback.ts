import { synthesizeEnglishIpa } from "../vocab-enricher";
import { cleanHeadword } from "../word-clean";
import {
  ensureWordAtlasIndex,
  fetchWordAtlasEntryDetails,
  resolveWordAtlasMedia,
} from "../word-atlas/resolver";
import { lookupLocalUniversalEntry, suggestDictionaryWords } from "./local-aggregator";
import type { UniversalDictEntry } from "./types";

const PERSIAN_RE = /[\u0600-\u06FF]/;

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * موتور Fallback محلی برای `POST /api/dictionary-lookup` (فاز ۱۳-۲):
 * ۱. اگر واژه در بانک ۱۱ کتاب وجود داشته باشد، آن را با مترادف‌ها، متضادها، هم‌آیندها و ترجمهٔ کاربردی غنی می‌کند.
 * ۲. اگر واژه خارج از بانک ۱۱ کتاب باشد، با استفاده از Word Atlas، پیشنهادهای نزدیک یا سنتز آوانگاری IPA،
 *    یک مدخل آموزشی استاندارد `UniversalDictEntry` می‌سازد تا هیچ درخواستی با خطای 502 شکست نخورد.
 */
export async function buildDictionaryLookupFallback(rawQuery: string): Promise<UniversalDictEntry | null> {
  const q = rawQuery.trim();
  if (!q) return null;

  await ensureWordAtlasIndex();
  const local = await lookupLocalUniversalEntry(q);

  if (local) {
    const details = await fetchWordAtlasEntryDetails(local.headword);
    const atlas = resolveWordAtlasMedia(local.headword, { allowKeywordFallback: false });
    const enrichedSenses = local.senses.map((s) => ({
      ...s,
      examples: s.examples.filter((ex) => ex.en.trim().length > 0).map((ex) => ({
        en: ex.en,
        ...(ex.fa?.trim() ? { fa: ex.fa.trim() } : {}),
        ...(ex.sourceLabel?.trim() ? { sourceLabel: ex.sourceLabel.trim() } : {}),
      })),
    }));

    const verifiedIpa = synthesizeEnglishIpa(local.headword) || undefined;
    return {
      ...local,
      phoneticUk: local.phoneticUk || details?.phoneticUk || verifiedIpa,
      phoneticUs: local.phoneticUs || details?.phoneticUs || verifiedIpa,
      senses: enrichedSenses,
      synonyms:
        local.synonyms.length > 0
          ? local.synonyms
          : details?.synonyms?.length
            ? details.synonyms
            : (atlas?.synonyms ?? []),
      antonyms:
        local.antonyms.length > 0
          ? local.antonyms
          : details?.antonyms?.length
            ? details.antonyms
            : (atlas?.antonyms ?? []),
      collocations:
        local.collocations.length > 0
          ? local.collocations
          : details?.collocations?.length
            ? details.collocations
            : (atlas?.collocations ?? []),
      source: "hybrid",
    };
  }

  const suggestions = await suggestDictionaryWords(q, 3);
  if (suggestions.length > 0) {
    const best = await lookupLocalUniversalEntry(suggestions[0]!.headword);
    if (best) return { ...best, source: "hybrid" };
  }

  const isFa = PERSIAN_RE.test(q);
  const headword = isFa ? q : cleanHeadword(q) || q.toLowerCase();
  const atlas = !isFa ? resolveWordAtlasMedia(headword, { allowKeywordFallback: false }) : null;
  const details = !isFa ? await fetchWordAtlasEntryDetails(headword) : null;
  const ipa = !isFa ? atlas?.phoneticUk || details?.phoneticUk || synthesizeEnglishIpa(headword) || undefined : undefined;

  return {
    headword,
    phoneticUk: ipa,
    phoneticUs: atlas?.phoneticUs || details?.phoneticUs || ipa,
    cefr: atlas?.cefr,
    topic: atlas?.topicFa,
    senses: [
      {
        pos: isFa ? "عبارت" : "word",
        meaningFa: isFa ? q : "",
        definitionEn: "",
        examples: [],
      },
    ],
    synonyms: details?.synonyms ?? atlas?.synonyms ?? [],
    antonyms: details?.antonyms ?? atlas?.antonyms ?? [],
    collocations: details?.collocations ?? atlas?.collocations ?? [],
    wordFamily: atlas?.wordFamily ?? [],
    bookOccurrences: [],
    imageUrl: atlas?.imageUrl,
    thumbUrl: atlas?.thumbUrl,
    source: "hybrid",
  };
}

/**
 * موتور Fallback تولید کارت خلاصهٔ حافظه برداری (SVG Base64) برای `POST /api/word-image` (فاز ۲.۲):
 * در غیاب سرویس تصویرساز ابری، یک کارت آموزشی تمیز با نماد کتاب باز و تایپوگرافی خوانا تولید می‌کند.
 */
export function buildWordImageFallbackBase64(word: string, meaning: string): string {
  const safeWord = escapeXml(word.trim().slice(0, 32));
  const safeMeaning = escapeXml((meaning || "واژهٔ آموزشی انگلیسی").trim().slice(0, 48));
  const ipa = escapeXml(synthesizeEnglishIpa(word));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f2922"/>
      <stop offset="55%" stop-color="#114b46"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="40" fill="url(#bg)"/>
  <circle cx="432" cy="84" r="96" fill="#10b981" fill-opacity="0.12"/>
  <circle cx="76" cy="432" r="108" fill="#f59e0b" fill-opacity="0.1"/>
  <rect x="34" y="36" width="444" height="440" rx="28" fill="#ffffff" fill-opacity="0.06" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
  <rect x="210" y="92" width="92" height="92" rx="24" fill="#10b981" fill-opacity="0.18" stroke="#34d399" stroke-opacity="0.65" stroke-width="2"/>
  <path d="M232 122c10 0 18 4 24 10 6-6 14-10 24-10v38c-10 0-18 4-24 10-6-6-14-10-24-10v-38z" fill="none" stroke="#a7f3d0" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M256 132v38" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round"/>
  <text x="256" y="246" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="800">${safeWord}</text>
  <text x="256" y="288" text-anchor="middle" fill="#99f6e4" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="600">${ipa}</text>
  <rect x="64" y="324" width="384" height="78" rx="18" fill="#0f172a" fill-opacity="0.48" stroke="#ffffff" stroke-opacity="0.12"/>
  <text x="256" y="372" text-anchor="middle" fill="#fde68a" font-family="Estedad, Tahoma, Arial, sans-serif" font-size="25" font-weight="700" direction="rtl">${safeMeaning}</text>
  <text x="256" y="442" text-anchor="middle" fill="#cbd5e1" fill-opacity="0.82" font-family="Estedad, Tahoma, Arial, sans-serif" font-size="16" font-weight="600" direction="rtl">کارت خلاصهٔ حافظه (آفلاین)</text>
</svg>`;

  return Buffer.from(svg, "utf8").toString("base64");
}
