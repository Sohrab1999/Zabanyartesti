export type InstallTab = "android" | "ios" | "desktop";

export interface InstallStep {
  n: string;
  text: string;
}

export interface InAppBrowserInfo {
  isInApp: boolean;
  appName: string | null;
  targetBrowser: "Safari" | "Chrome";
  hint: string;
}

const IN_APP_PATTERNS: ReadonlyArray<{ pattern: RegExp; name: string }> = [
  { pattern: /Telegram/i, name: "تلگرام" },
  { pattern: /Instagram/i, name: "اینستاگرام" },
  { pattern: /Eitaa/i, name: "ایتا" },
  { pattern: /Bale/i, name: "بله" },
  { pattern: /Rubika/i, name: "روبیکا" },
  { pattern: /Shad/i, name: "شاد" },
  { pattern: /WhatsApp/i, name: "واتساپ" },
  { pattern: /FBAN|FBAV|Line|Twitter|MicroMessenger|wv\)/i, name: "مرورگر داخلی پیام‌رسان" },
];

export const INSTALL_STEPS_BY_PLATFORM: Record<InstallTab, InstallStep[]> = {
  android: [
    { n: "۱", text: "کتابخانه ویژن را در مرورگر Chrome باز کن" },
    { n: "۲", text: "منوی سه‌نقطهٔ گوشهٔ بالای مرورگر را لمس کن" },
    { n: "۳", text: "گزینهٔ «Install app / افزودن به صفحهٔ اصلی» را انتخاب کن" },
    { n: "۴", text: "آیکون کتابخانه ویژن کنار اپ‌های گوشی می‌نشیند و با یک لمس باز می‌شود" },
  ],
  ios: [
    { n: "۱", text: "کتابخانه ویژن را با مرورگر Safari باز کن (نه مرورگر تلگرام یا اینستاگرام)" },
    { n: "۲", text: "دکمهٔ اشتراک (Share — مربع با فلش رو به بالا) را در نوار پایین بزن" },
    { n: "۳", text: "صفحه را کمی بالا بکش و گزینهٔ «Add to Home Screen» را بزن" },
    { n: "۴", text: "در بالا روی «Add» بزن تا آیکون کتابخانه ویژن به صفحهٔ اصلی اضافه شود" },
  ],
  desktop: [
    { n: "۱", text: "کتابخانه ویژن را با مرورگر Chrome یا Microsoft Edge باز کن" },
    { n: "۲", text: "روی آیکون نصب (دانلود داخل نمایشگر) در انتهای نوار آدرس کلیک کن" },
    { n: "۳", text: "اگر آیکون را نمی‌بینی، از منوی سه‌نقطه گزینهٔ «Install کتابخانه ویژن» را بزن" },
    { n: "۴", text: "اپلیکیشن در پنجرهٔ مستقل باز می‌شود و میانبر آن روی دسکتاپ ذخیره می‌شود" },
  ],
};

export function resolveInstallGuideTab(userAgent = ""): InstallTab {
  const ua = userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function detectInAppBrowser(userAgent = ""): InAppBrowserInfo {
  const ua = userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const targetBrowser: "Safari" | "Chrome" = isIOS ? "Safari" : "Chrome";
  const matched = IN_APP_PATTERNS.find((entry) => entry.pattern.test(ua));

  if (!matched) {
    return {
      isInApp: false,
      appName: null,
      targetBrowser,
      hint: "",
    };
  }

  return {
    isInApp: true,
    appName: matched.name,
    targetBrowser,
    hint: `شما داخل مرورگر داخلی ${matched.name} هستید؛ برای نصب، لینک زیر را کپی کرده و در ${targetBrowser} باز کنید.`,
  };
}
