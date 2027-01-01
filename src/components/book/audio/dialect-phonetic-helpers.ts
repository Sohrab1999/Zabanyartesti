import type { VoiceAccent } from "@/lib/voice-helpers";

export const DEFAULT_SLOW_SPEED_LABEL = "۰.۷×";

export interface DialectPhoneticItem {
  accent: VoiceAccent;
  code: "UK" | "US";
  ipa?: string;
  ariaPrefix: string;
  title: string;
}

export interface SpeakButtonMeta {
  mainAriaLabel: string;
  mainTitle: string;
  slowAriaLabel: string;
  slowTitle: string;
  slowText: string;
}

/**
 * تبدیل آوانگارهای UK و US به دو دکمهٔ مستقل و صادقانه برای مقایسهٔ تلفظ.
 * حتی وقتی آوانگار UK و US یکسان باشد (مثل about)، هر دو دکمه نمایش داده می‌شوند تا شنیدن تفاوت لهجه ممکن باشد.
 */
export function buildDialectPhoneticItems(
  phoneticUk?: string | null,
  phoneticUs?: string | null,
): DialectPhoneticItem[] {
  const uk = phoneticUk?.trim() || undefined;
  const us = phoneticUs?.trim() || undefined;
  if (!uk && !us) return [];

  return [
    {
      accent: "uk",
      code: "UK",
      ipa: uk,
      ariaPrefix: "پخش تلفظ بریتیش (UK)",
      title: "پخش با لهجهٔ بریتیش (UK)",
    },
    {
      accent: "us",
      code: "US",
      ipa: us,
      ariaPrefix: "پخش تلفظ امریکن (US)",
      title: "پخش با لهجهٔ امریکن (US)",
    },
  ];
}

/** ساخت برچسب‌های دسترس‌پذیر دکمهٔ اصلی و دکمهٔ آهستهٔ SpeakButton */
export function formatSpeakButtonMeta(
  speechTarget: string,
  speedLabel: string,
  opts?: { label?: string; accent?: VoiceAccent; slowLabel?: string; playing?: boolean; slowPlaying?: boolean },
): SpeakButtonMeta {
  const preview = speechTarget.slice(0, 40);
  const accentTag = opts?.accent === "uk" ? " بریتیش" : opts?.accent === "us" ? " امریکن" : "";
  const slowText = opts?.slowLabel?.trim() || DEFAULT_SLOW_SPEED_LABEL;

  return {
    mainAriaLabel: opts?.label ?? `پخش صوتی${accentTag}: ${preview}`,
    mainTitle: opts?.playing ? "توقف پخش" : `روخوانی${accentTag} (${speedLabel})`,
    slowAriaLabel: `پخش آهسته${accentTag} (${slowText}): ${preview}`,
    slowTitle: opts?.slowPlaying ? "توقف پخش آهسته" : `پخش آهسته (${slowText})`,
    slowText,
  };
}
