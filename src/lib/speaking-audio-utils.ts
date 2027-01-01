/**
 * ابزارهای خالص لایهٔ صوتی و متنی برای استودیو گفتار (فاز ۱-۱):
 *  - محاسبهٔ پویا و هوشمند سقف ضبط متناسب با طول متن (۶ تا ۲۵ ثانیه)
 *  - شکستن پاراگراف‌های طولانی به جملات قابل تمرین برای سایه‌خوانی
 *  - منبع واحد توابع پایه (`toneCls` و `onceEnd`) بدون تکرار بین زیرماژول‌ها
 */

export type SpeakingTone = "great" | "good" | "try";

export interface SentenceChunk {
  en: string;
  fa: string;
}

export const MIN_RECORD_MS = 6000;
export const MAX_DYNAMIC_RECORD_MS = 25000;
export const AUTO_STOP_BUFFER_MS = 400;

const MS_PER_WORD = 750;
const BASE_RECORD_OVERHEAD_MS = 3800;

/** شمارش واژه‌های انگلیسی یک عبارت برای تخمین زمان خوانش زبان‌آموز */
export function countSpokenWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * محاسبهٔ مدت‌زمان پویا برای ضبط صدا بر اساس تعداد کلمات متن هدف:
 * - تک‌واژه یا عبارت کوتاه (۱ تا ۲ کلمه): حداقل ۶۰۰۰ میلی‌ثانیه
 * - جمله یا پاراگراف بلند: متناسب با ۷۵۰ms به ازای هر کلمه + حاشیه شروع/توقف
 * - سقف ایمن: ۲۵۰۰۰ میلی‌ثانیه (برای جلوگیری از فایل‌های سنگین)
 */
export function computeDynamicRecordMs(targetText: string): number {
  const words = countSpokenWords(targetText);
  if (words <= 2) return MIN_RECORD_MS;
  const estimated = Math.round(BASE_RECORD_OVERHEAD_MS + words * MS_PER_WORD);
  return Math.max(MIN_RECORD_MS, Math.min(MAX_DYNAMIC_RECORD_MS, estimated));
}

const ABBR_PLACEHOLDER = "\u0000";
const EN_ABBREVIATIONS = /\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e)\./gi;

function splitEnglishSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const masked = trimmed.replace(EN_ABBREVIATIONS, (m) => m.slice(0, -1) + ABBR_PLACEHOLDER);
  const parts = masked
    .split(/(?<=[.!?]["”']?)\s+(?=[A-Z0-9"“'])/)
    .map((s) => s.replaceAll(ABBR_PLACEHOLDER, ".").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

function splitPersianSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const parts = trimmed
    .split(/(?<=[.!?؟؛]["”»']?)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

/**
 * شکستن یک پاراگراف انگلیسی و ترجمهٔ فارسی آن به قطعات جمله‌به‌جمله برای تمرین سایه‌خوانی.
 * اگر تعداد جملات انگلیسی و فارسی برابر باشد نگاشت ۱به‌۱ انجام می‌شود؛
 * در غیر این صورت ترجمه به‌صورت متناسب تراز می‌شود تا هیچ جمله‌ای بدون ترجمه نماند.
 */
export function splitParagraphIntoSentences(en: string, fa: string): SentenceChunk[] {
  const enSentences = splitEnglishSentences(en);
  if (enSentences.length === 0) return [];
  const cleanFa = fa.trim();
  if (enSentences.length === 1) return [{ en: enSentences[0], fa: cleanFa }];

  const faSentences = splitPersianSentences(cleanFa);
  if (faSentences.length === enSentences.length) {
    return enSentences.map((s, i) => ({ en: s, fa: faSentences[i] }));
  }

  if (faSentences.length <= 1) {
    return enSentences.map((s) => ({ en: s, fa: cleanFa }));
  }

  const ratio = faSentences.length / enSentences.length;
  return enSentences.map((s, i) => {
    const start = Math.min(faSentences.length - 1, Math.floor(i * ratio));
    const end =
      i === enSentences.length - 1
        ? faSentences.length
        : Math.max(start + 1, Math.min(faSentences.length, Math.floor((i + 1) * ratio)));
    return { en: s, fa: faSentences.slice(start, end).join(" ") };
  });
}

/** نگاشت tone نمره به کلاس رنگ — منبع واحد مشترک میان SayIt، Roleplay و Shadowing */
export function toneCls(tone: SpeakingTone): string {
  if (tone === "great") {
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
  }
  if (tone === "good") {
    return "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400";
  }
  return "border-orange-500/40 bg-orange-500/15 text-orange-700 dark:text-orange-400";
}

/** تضمین اجرای حداکثر یک‌بارهٔ callback پایان پخش صوت (`onEnd` / `onerror`) */
export function onceEnd(cb: () => void): () => void {
  let called = false;
  return () => {
    if (called) return;
    called = true;
    cb();
  };
}
