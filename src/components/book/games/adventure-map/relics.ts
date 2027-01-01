/**
 * سیستم یادگارهای تقویتی (`Relic Perks` — فاز ۲-۱) برای «نقشه ماجراجویی».
 * طراحی‌شده بر پایهٔ الگوی `Reversible Stat Modifiers` از اسکیل `rpg` و `roguelike`.
 */

export type RelicId = "shield_charm" | "hint_compass" | "eagle_lens" | "star_magnet";

export interface RelicMeta {
  id: RelicId;
  nameFa: string;
  descFa: string;
  emoji: string;
  badgeClass: string;
}

export interface RelicModifiers {
  /** نادیده گرفتن اولین خطای بازیکن در طول مرحله (`shield_charm`) */
  ignoreFirstError: boolean;
  /** اعطای یک سرنخ رایگان در هر مرحله (`hint_compass`) */
  freeStageHint: boolean;
  /** تعداد گزینه‌های انحرافی حذف‌شده در آزمون/شنیداری (`eagle_lens`) */
  distractorReduction: number;
  /** تخفیف تعداد خطا هنگام محاسبهٔ ستاره‌های مرحله (`star_magnet`) */
  starErrorForgiveness: number;
}

export const RELICS_CATALOG: readonly RelicMeta[] = [
  {
    id: "shield_charm",
    nameFa: "طلسم سپر",
    descFa: "اولین خطای تو در هر مرحله بخشیده می‌شود و خطا حساب نمی‌شود.",
    emoji: "🛡️",
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "hint_compass",
    nameFa: "قطب‌نمای سرنخ",
    descFa: "در هر مرحله یک سرنخ رایگان می‌دهد: حذف ۱ گزینه، نمایش حرف درست یا نشان‌دادن یک جفت.",
    emoji: "🧭",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    id: "eagle_lens",
    nameFa: "عدسی عقاب",
    descFa: "در مراحل چهارگزینه‌ای و شنیداری، یک گزینهٔ غلط را خودکار حذف می‌کند.",
    emoji: "🦅",
    badgeClass: "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  },
  {
    id: "star_magnet",
    nameFa: "آهن‌ربای ستاره",
    descFa: "حتی با ۱ خطا در پایان مرحله هم ۳ ستارهٔ کامل می‌گیری!",
    emoji: "🧲",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200",
  },
];

const VALID_RELIC_IDS = new Set<string>(RELICS_CATALOG.map((r) => r.id));

export function isValidRelicId(v: unknown): v is RelicId {
  return typeof v === "string" && VALID_RELIC_IDS.has(v);
}

/**
 * پاک‌سازی و مهاجرت خودکار کلیدهای ذخیره‌شدهٔ یادگارها:
 * کلید قدیمی `chrono_sand` به‌صورت خودکار به `hint_compass` نگاشت و بدون تکرار ذخیره می‌شود.
 */
export function normalizeRelicIds(raw: unknown): RelicId[] {
  if (!Array.isArray(raw)) return ["shield_charm"];
  const seen = new Set<RelicId>();
  const out: RelicId[] = [];
  for (const item of raw) {
    const mapped = item === "chrono_sand" ? "hint_compass" : item;
    if (isValidRelicId(mapped) && !seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

export function getRelicMeta(id: RelicId): RelicMeta | undefined {
  return RELICS_CATALOG.find((r) => r.id === id);
}

/**
 * محاسبهٔ ضرایب و تغییرات مشتق‌شده (`Derived Modifiers`) از لیست یادگارهای فعال.
 * بدون تغییر وضعیت پایه (`Pure Function`).
 */
export function computeRelicModifiers(activeRelics: readonly RelicId[] = []): RelicModifiers {
  const set = new Set<RelicId>(activeRelics);
  return {
    ignoreFirstError: set.has("shield_charm"),
    freeStageHint: set.has("hint_compass"),
    distractorReduction: set.has("eagle_lens") ? 1 : 0,
    starErrorForgiveness: set.has("star_magnet") ? 1 : 0,
  };
}

/**
 * تعداد خانه‌های مجاز انتخاب یادگار بر اساس تعداد مراحل فتح‌شده در نقشه:
 * شروع ماجراجویی = ۱ یادگار، پس از فتح ۳ مرحله = ۲ یادگار، پس از فتح ۶ مرحله = ۳ یادگار.
 */
export function unlockedRelicSlots(completedStages: number): number {
  if (completedStages >= 6) return 3;
  if (completedStages >= 3) return 2;
  return 1;
}

/** تشخیص بازشدن جایگاه جدید یادگار هنگام افزایش تعداد مراحل فتح‌شده (آستانه‌های ۳ و ۶) */
export function detectUnlockedRelicSlot(prevCompleted: number, nextCompleted: number): number | null {
  const before = unlockedRelicSlots(prevCompleted);
  const after = unlockedRelicSlots(nextCompleted);
  return after > before ? after : null;
}

/** افزودن یا حذف یک یادگار با رعایت سقف اسلات‌های مجاز */
export function toggleRelicSelection(
  current: readonly RelicId[],
  id: RelicId,
  maxSlots = 2,
): RelicId[] {
  const limit = Math.max(1, maxSlots);
  if (current.includes(id)) {
    return current.filter((item) => item !== id);
  }
  if (current.length >= limit) {
    return [...current.slice(current.length - limit + 1), id];
  }
  return [...current, id];
}
