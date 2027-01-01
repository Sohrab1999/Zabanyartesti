import {
  resolveEffectiveEngine,
  type BrowserVoiceCapabilities,
  type VoiceAccent,
  type VoiceEngine,
} from "@/lib/voice-helpers";
import type { VoiceSpeed } from "@/lib/voice-store";

/** رویداد سراسری بازکردن دیالوگ تنظیمات صدا از هدر یا کشوی موبایل */
export const OPEN_VOICE_SETTINGS_EVENT = "visionone:open-voice-settings";

/** جملهٔ آموزشی کوتاه برای دکمهٔ «تست صدا» داخل پنل تنظیمات */
export const VOICE_TEST_SENTENCE = "Knowledge opens every door.";

const SPEED_BADGES_FA: Record<number, string> = { 0.75: "۰.۷۵×", 0.9: "۰.۹×", 1: "۱×", 1.2: "۱.۲×" };
const SPEED_WORDS_FA: Record<number, string> = { 0.75: "آهسته", 0.9: "شمرده", 1: "طبیعی", 1.2: "سریع" };
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** نمایش فارسی خوانای هر ضریب سرعت با اعداد فارسی (مثلاً `۰.۸۵×` یا `۱.۳۵×`) */
export function formatSpeedBadgeFa(speed: VoiceSpeed): string {
  const rounded = Math.round(speed * 100) / 100;
  if (SPEED_BADGES_FA[rounded]) return SPEED_BADGES_FA[rounded]!;
  const str = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${str.replace(/\d/g, (d) => FA_DIGITS[Number(d)]!)}×`;
}

export function describeSpeedWordFa(speed: VoiceSpeed): string {
  const rounded = Math.round(speed * 100) / 100;
  if (SPEED_WORDS_FA[rounded]) return SPEED_WORDS_FA[rounded]!;
  if (rounded < 0.7) return "خیلی آهسته";
  if (rounded < 0.85) return "آهسته";
  if (rounded < 0.97) return "شمرده";
  if (rounded <= 1.1) return "طبیعی";
  if (rounded <= 1.45) return "سریع";
  return "خیلی سریع";
}

export interface VoiceTriggerSummary {
  effectiveEngine: VoiceEngine;
  autoFallbackToCloud: boolean;
  engineLabel: string;
  accentCode: "UK" | "US";
  speedBadge: string;
  speedWord: string;
  compactText: string;
  fullText: string;
  ariaLabel: string;
}

/** تولید برچسب صادقانه و بدون تناقض برای تریگر Popover بر اساس موتور مؤثر، لهجه و سرعت */
export function formatVoiceTriggerLabel(opts: {
  preferredEngine: VoiceEngine;
  nativeAvailable: boolean | null;
  accent: VoiceAccent;
  speed: VoiceSpeed;
}): VoiceTriggerSummary {
  const effectiveEngine = resolveEffectiveEngine(opts.preferredEngine, opts.nativeAvailable);
  const autoFallbackToCloud = opts.preferredEngine === "browser" && opts.nativeAvailable === false;
  const engineLabel =
    effectiveEngine === "browser" ? "بومی مرورگر" : autoFallbackToCloud ? "سرور (خودکار)" : "سرور";
  const accentCode = opts.accent === "us" ? "US" : "UK";
  const speedBadge = formatSpeedBadgeFa(opts.speed);
  const speedWord = describeSpeedWordFa(opts.speed);

  return {
    effectiveEngine,
    autoFallbackToCloud,
    engineLabel,
    accentCode,
    speedBadge,
    speedWord,
    compactText: `${speedBadge} · ${accentCode}`,
    fullText: `صدا: ${engineLabel} · ${accentCode} · ${speedWord}`,
    ariaLabel: `تنظیمات صدا و لهجه — ${engineLabel}، لهجه ${accentCode}، سرعت ${speedWord} (${speedBadge})`,
  };
}

export interface BrowserVoiceNotes {
  engineNote: string | null;
  accentNote: string | null;
}

/** تولید راهنمای شفاف ۱خطی در صورت نبود صدای انگلیسی یا تک‌لهجه‌بودن مرورگر دستگاه */
export function describeBrowserVoiceNotesFa(
  caps: BrowserVoiceCapabilities | null,
  effectiveEngine: VoiceEngine,
  accent: VoiceAccent,
): BrowserVoiceNotes {
  if (!caps) return { engineNote: null, accentNote: null };
  if (!caps.hasAny) {
    return {
      engineNote: "صدای انگلیسی روی این مرورگر نصب نیست؛ پخش خودکار از سرور فعال است.",
      accentNote: null,
    };
  }
  if (effectiveEngine !== "browser") return { engineNote: null, accentNote: null };
  if (accent === "uk" && !caps.hasUk && caps.hasUs) {
    return { engineNote: null, accentNote: "مرورگر شما فقط صدای امریکن (US) دارد؛ برای بریتیش از موتور «سرور» استفاده کن." };
  }
  if (accent === "us" && !caps.hasUs && caps.hasUk) {
    return { engineNote: null, accentNote: "مرورگر شما فقط صدای بریتیش (UK) دارد؛ برای امریکن از موتور «سرور» استفاده کن." };
  }
  if (!caps.hasUk && !caps.hasUs) {
    return { engineNote: null, accentNote: "این دستگاه فقط یک صدای انگلیسی عمومی دارد؛ تفکیک کامل UK/US با موتور سرور است." };
  }
  return { engineNote: null, accentNote: null };
}
