/**
 * منطق خالص انتخاب صدای مرورگر، نگاشت لهجهٔ UK/US، تشخیص موتور مؤثر
 * و پیام‌های خطای فارسی برای موتور تلفظ نسل دوم.
 */

export type VoiceAccent = "uk" | "us";
export type VoiceEngine = "browser" | "cloud";
export type SpeakErrorCode = "offline" | "quota" | "unavailable";

export interface BrowserVoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

export interface BrowserVoiceCapabilities {
  hasAny: boolean;
  hasUk: boolean;
  hasUs: boolean;
  matchedUkName: string | null;
  matchedUsName: string | null;
}

export const ALLOWED_CLOUD_VOICES = [
  "tongtong", "chuichui", "xiaochen", "jam", "kazi", "douji", "luodo",
] as const;

export type CloudVoiceId = (typeof ALLOWED_CLOUD_VOICES)[number];

const ACCENT_CLOUD_VOICE: Record<VoiceAccent, CloudVoiceId> = { uk: "jam", us: "kazi" };
const UK_HINT = /\b(uk|british|gb|daniel|serena|arthur|martha|oliver|kate|libby|sonia|ryan)\b/;
const US_HINT = /\b(us|american|samantha|alex|allison|ava|nicky|aria|jenny|guy|davis|andrew)\b/;

const normLang = (lang: string): string => lang.trim().toLowerCase().replace(/_/g, "-");
const isUk = (lang: string): boolean => lang === "en-gb" || lang.startsWith("en-gb-");
const isUs = (lang: string): boolean => lang === "en-us" || lang.startsWith("en-us-");

/** امتیازدهی خالص صداهای انگلیسی مرورگر بر اساس لهجهٔ هدف (`uk` / `us`) و کیفیت گوینده */
export function scoreBrowserVoice(voice: BrowserVoiceLike, accent: VoiceAccent = "uk"): number {
  const lang = normLang(voice.lang || "");
  if (!lang.startsWith("en")) return -1;

  const name = (voice.name || "").toLowerCase();
  let score = 0;

  if (accent === "uk") {
    score += isUk(lang) ? 20 : /^en-(au|ie|nz)/.test(lang) ? 8 : isUs(lang) ? 4 : 2;
    if (UK_HINT.test(name)) score += 4;
  } else {
    score += isUs(lang) ? 20 : lang.startsWith("en-ca") ? 8 : isUk(lang) ? 4 : 2;
    if (US_HINT.test(name)) score += 4;
  }

  if (/\bnatural\b|\bneural\b/.test(name)) score += 6;
  if (/google/.test(name)) score += 5;
  if (/premium|enhanced|online/.test(name)) score += 3;
  if (/microsoft|apple|siri/.test(name)) score += 2;
  if (voice.localService) score += 1;
  return score;
}

/** انتخاب بهترین صدای انگلیسی موجود برای لهجهٔ انتخابی */
export function pickBestBrowserVoice<T extends BrowserVoiceLike>(
  voices: readonly T[],
  accent: VoiceAccent = "uk",
): T | null {
  let best: T | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const s = scoreBrowserVoice(voice, accent);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best;
}

/** استخراج قابلیت‌های واقعی صداهای انگلیسی دستگاه برای نمایش صادقانه در UI */
export function inspectBrowserVoiceCapabilities(
  voices: readonly BrowserVoiceLike[],
): BrowserVoiceCapabilities {
  const en = voices.filter((v) => normLang(v.lang || "").startsWith("en"));
  const uk = en.filter((v) => isUk(normLang(v.lang || "")));
  const us = en.filter((v) => isUs(normLang(v.lang || "")));
  return {
    hasAny: en.length > 0,
    hasUk: uk.length > 0,
    hasUs: us.length > 0,
    matchedUkName: pickBestBrowserVoice(uk, "uk")?.name ?? null,
    matchedUsName: pickBestBrowserVoice(us, "us")?.name ?? null,
  };
}

/** تعیین موتور مؤثر واقعی با توجه به ترجیح کاربر و در دسترس بودن صدای بومی */
export function resolveEffectiveEngine(
  preferred: VoiceEngine,
  nativeAvailable: boolean | null,
): VoiceEngine {
  return preferred === "cloud" || nativeAvailable === false ? "cloud" : "browser";
}

/** نگاشت امن لهجهٔ UK/US (یا صدای صریح) به صداهای مجاز `/api/tts` */
export function resolveAccentCloudVoice(accent: VoiceAccent, explicitVoice?: string): CloudVoiceId {
  if (explicitVoice && (ALLOWED_CLOUD_VOICES as readonly string[]).includes(explicitVoice)) {
    return explicitVoice as CloudVoiceId;
  }
  return ACCENT_CLOUD_VOICE[accent];
}

function formatRetryHintFa(retryHint?: string | number): string {
  const secs = typeof retryHint === "number" ? retryHint : Number(retryHint);
  if (Number.isFinite(secs) && secs > 0) {
    if (secs >= 3600) return ` (حدود ${Math.ceil(secs / 3600).toLocaleString("fa-IR")} ساعت دیگر)`;
    if (secs >= 60) return ` (حدود ${Math.ceil(secs / 60).toLocaleString("fa-IR")} دقیقهٔ دیگر)`;
    return ` (${Math.ceil(secs).toLocaleString("fa-IR")} ثانیهٔ دیگر)`;
  }
  return typeof retryHint === "string" && retryHint.trim() ? ` (${retryHint.trim()})` : "";
}

/** تبدیل کد خطای تلفظ به پیام راهنمای شفاف فارسی */
export function describeSpeakErrorFa(code: SpeakErrorCode, retryHint?: string | number): string {
  if (code === "quota") {
    return `سقف روزانهٔ صدای سرور پر شده است${formatRetryHintFa(retryHint)}. برای ادامه، صدای بومی مرورگر را فعال کن یا کمی بعد تلاش کن.`;
  }
  if (code === "offline") {
    return "اتصال اینترنت برقرار نیست و این تلفظ هنوز در کش آفلاین ذخیره نشده است.";
  }
  return "پخش تلفظ روی این دستگاه ممکن نشد؛ لطفاً تنظیمات صدا یا اتصال اینترنت را بررسی کن.";
}
