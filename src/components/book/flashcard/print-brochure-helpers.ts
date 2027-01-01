import type { VocabEntry } from "@/data/types";
import { toEnDigits } from "@/lib/class-store";

/** حالت چیدمان چاپ فلش‌کارت: دورو آینه‌ای (duplex) یا یک‌رو برگه مطالعه (single) */
export type PrintLayoutMode = "duplex" | "single";

/** گزینه‌های سقف تعداد واژه در هر نوبت چاپ */
export type PrintCardLimit = 16 | 32 | 64;

export const PRINT_CARD_LIMITS: readonly PrintCardLimit[] = [16, 32, 64];
export const CARDS_PER_PAGE = 8;

export interface PrintFlashcardOptions {
  mode: PrintLayoutMode;
  includePhonetic: boolean;
  includeExample: boolean;
  maxCardsLimit: PrintCardLimit;
}

export const DEFAULT_PRINT_OPTIONS: PrintFlashcardOptions = {
  mode: "duplex",
  includePhonetic: true,
  includeExample: false,
  maxCardsLimit: 64,
};

export const PRINT_PREFS_KEY = "visionone:print-prefs";

/** بازیابی امن تنظیمات چاپ فلش‌کارت از localStorage */
export function readPrintPrefs(): PrintFlashcardOptions {
  if (typeof window === "undefined") return DEFAULT_PRINT_OPTIONS;
  try {
    const raw = window.localStorage.getItem(PRINT_PREFS_KEY);
    if (!raw) return DEFAULT_PRINT_OPTIONS;
    const p = JSON.parse(raw) as Partial<PrintFlashcardOptions>;
    const mode: PrintLayoutMode = p.mode === "single" ? "single" : "duplex";
    const limit: PrintCardLimit = p.maxCardsLimit === 16 || p.maxCardsLimit === 32 || p.maxCardsLimit === 64 ? p.maxCardsLimit : 64;
    return {
      mode,
      includePhonetic: typeof p.includePhonetic === "boolean" ? p.includePhonetic : DEFAULT_PRINT_OPTIONS.includePhonetic,
      includeExample: typeof p.includeExample === "boolean" ? p.includeExample : DEFAULT_PRINT_OPTIONS.includeExample,
      maxCardsLimit: limit,
    };
  } catch {
    return DEFAULT_PRINT_OPTIONS;
  }
}

/** ذخیرهٔ تنظیمات چاپ فلش‌کارت در localStorage */
export function savePrintPrefs(opts: PrintFlashcardOptions): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRINT_PREFS_KEY, JSON.stringify(opts));
  } catch {
    /* noop */
  }
}

export interface PrintJobStats {
  /** تعداد نهایی کارت‌هایی که چاپ می‌شوند */
  cardCount: number;
  /** تعداد کل صفحات چاپی تولیدشده در شیت */
  sheetPages: number;
  /** تعداد برگ کاغذ A4 فیزیکی مورد نیاز */
  paperSheets: number;
  /** آیا تعداد واژگان ورودی بیشتر از سقف انتخاب‌شده است؟ */
  oversized: boolean;
  /** تعداد کارت در هر صفحه A4 */
  perPage: number;
}

export interface PrintBatchRange {
  index: number;
  start: number;
  end: number;
  count: number;
}

/** تقسیم مجموعه واژگان بزرگ به بسته‌های متوالی بر اساس سقف انتخاب‌شده */
export function buildBatchRanges(totalEntries: number, limit: PrintCardLimit): PrintBatchRange[] {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalEntries) ? totalEntries : 0));
  if (safeTotal === 0) return [];
  const ranges: PrintBatchRange[] = [];
  for (let start = 0, index = 0; start < safeTotal; start += limit, index++) {
    const end = Math.min(safeTotal, start + limit);
    ranges.push({ index, start, end, count: end - start });
  }
  return ranges;
}

/** محاسبه آمار دقیق تعداد کارت‌ها و برگه‌های A4 برای چاپ دورو یا یک‌رو */
export function computePrintJobStats(
  totalEntries: number,
  options: Pick<PrintFlashcardOptions, "mode" | "maxCardsLimit">,
): PrintJobStats {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalEntries) ? totalEntries : 0));
  const cardCount = Math.min(safeTotal, options.maxCardsLimit);
  const paperSheets = cardCount === 0 ? 0 : Math.ceil(cardCount / CARDS_PER_PAGE);
  const sheetPages = options.mode === "duplex" ? paperSheets * 2 : paperSheets;

  return {
    cardCount,
    sheetPages,
    paperSheets,
    oversized: safeTotal > options.maxCardsLimit,
    perPage: CARDS_PER_PAGE,
  };
}

/** استخراج واژه نمونه برای نمایش پیش‌نمایش زنده داخل دیالوگ چاپ */
export function pickPreviewEntry(entries: readonly VocabEntry[]): VocabEntry | null {
  if (!entries || entries.length === 0) return null;
  return entries.find((e) => Boolean(e.phonetic && e.example)) ?? entries.find((e) => Boolean(e.phonetic)) ?? entries[0];
}

export interface TeacherBrochureInput {
  teacherName?: string;
  schoolOrClass?: string;
  classCode?: string;
}

export interface TeacherBrochureBadge {
  hasInfo: boolean;
  teacherLine: string;
  /** کد خالص عددی (حداکثر ۶ رقم لاتین، مثلاً 482915) */
  classCodeFormatted: string;
  /** نمایش خوانا با فاصله میان دو سه‌رقمی (مثلاً 482 915) */
  classCodeDisplay: string;
  /** آیا کد کلاس دقیقاً ۶ رقم عددی معتبر است؟ */
  isValidClassCode: boolean;
}

/** تبدیل ارقام فارسی/عربی و پاک‌سازی ورودی کد کلاس به صرفاً ارقام انگلیسی (حداکثر ۶ رقم) */
export function sanitizeClassCodeInput(raw: string | undefined): string {
  return toEnDigits(raw ?? "").replace(/\D/g, "").slice(0, 6);
}

/** فرمت‌سازی و پاک‌سازی اطلاعات اختصاصی معلم برای درج روی بروشور چاپی A4 */
export function formatTeacherBrochureBadge(input: TeacherBrochureInput): TeacherBrochureBadge {
  const teacher = (input.teacherName ?? "").trim().slice(0, 48);
  const school = (input.schoolOrClass ?? "").trim().slice(0, 48);
  const rawCode = sanitizeClassCodeInput(input.classCode);
  const classCodeDisplay = rawCode.length > 3 ? `${rawCode.slice(0, 3)} ${rawCode.slice(3)}` : rawCode;

  const lineParts: string[] = [];
  if (teacher) lineParts.push(`دبیر: ${teacher}`);
  if (school) lineParts.push(school);

  const teacherLine = lineParts.join(" · ");
  const hasInfo = teacherLine.length > 0 || rawCode.length > 0;

  return {
    hasInfo,
    teacherLine,
    classCodeFormatted: rawCode,
    classCodeDisplay,
    isValidClassCode: rawCode.length === 6,
  };
}

export const OPEN_BROCHURE_EVENT = "visionone:open-brochure";

export interface BrochureOpenDetail {
  teacherName?: string;
  schoolOrClass?: string;
  classCode?: string;
}

/** باز کردن سراسری دیالوگ پوستر و بروشور معلم از هر صفحه (داشبورد کلاس یا قفسه کتاب) */
export function openBrochureDialog(detail?: BrochureOpenDetail): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent<BrochureOpenDetail>(OPEN_BROCHURE_EVENT, { detail }));
  } catch {
    /* noop */
  }
}
