import { faNum } from "@/lib/utils";
import type { ArenaMode } from "./use-duel-room-actions";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ALL_LESSON_SENTINEL = -1;

export type ArenaSetupTab = "live" | "bot" | "join";

/** تبدیل ارقام فارسی/عربی به لاتین برای کد اتاق */
export function toEnDigits(s: string): string {
  return s
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/**
 * تبدیل رقم‌به‌رقم کد اتاق به ارقام فارسی بدون جداکنندهٔ هزارگان (مثلاً "3940" -> "۳۹۴۰").
 * از `faNum(Number(code))` جلوگیری می‌کند تا ویرگول هزارگان یا حذف صفر ابتدایی رخ ندهد.
 */
export function formatDuelRoomCodeFa(rawCode: string): string {
  const digits = toEnDigits(String(rawCode ?? "")).replace(/\D/g, "");
  return digits.replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/** محاسبهٔ نتیجهٔ دوئل آنلاین از روی امتیاز من و حریف */
export function computeOnlineResult(
  meScore: number | undefined,
  oppScore: number | undefined,
): "win" | "loss" | "draw" | "solo" {
  if (meScore === undefined || oppScore === undefined) return "solo";
  return meScore > oppScore ? "win" : meScore < oppScore ? "loss" : "draw";
}

/** تعیین تب اولیهٔ فرم تنظیمات آرنا (ورود با لینک دعوت مستقیم روی تب «پیوستن با کد» باز می‌شود) */
export function resolveInitialSetupTab(initialJoinCode?: string): ArenaSetupTab {
  const clean = toEnDigits(initialJoinCode ?? "").replace(/\D/g, "");
  return clean.length > 0 ? "join" : "live";
}

/** به‌روزرسانی ردیف پاسخ‌های درست پیاپی (streak) در هر Reveal برای دو بازیکن */
export function updateDuelStreaks(
  prev: { me: number; opp: number },
  meCorrect: boolean,
  oppCorrect: boolean,
): { me: number; opp: number } {
  return {
    me: meCorrect ? prev.me + 1 : 0,
    opp: oppCorrect ? prev.opp + 1 : 0,
  };
}

/** متن دقیق دیالوگ تأیید خروج متناسب با حالت فعال (اتاق زنده در برابر ربات آفلاین / چالش نوبتی) */
export function getDuelExitDialogCopy(mode: ArenaMode): { title: string; description: string } {
  if (mode === "offline-bot") {
    return {
      title: "تمرین با ربات را متوقف می‌کنی؟",
      description: "امتیاز این دور آفلاین ثبت نمی‌شود، اما هر زمان بخواهی می‌توانی دوباره شروع کنی.",
    };
  }
  if (mode === "ghost-challenge") {
    return {
      title: "از چالش نوبتی خارج می‌شوی؟",
      description: "پیشرفت این تلاش ذخیره نمی‌شود؛ می‌توانی بعداً دوباره با همین لینک تلاش کنی.",
    };
  }
  return {
    title: "از اتاق زنده خارج می‌شوی؟",
    description: "اتاق و امتیاز این دور از دست می‌رود و حریفت در اتاق تنها می‌ماند.",
  };
}

export function describeOpt(text: string, idx: number): string {
  return `گزینه ${faNum(idx + 1)}: ${text}`;
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveDuelLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSON_SENTINEL) return ALL_LESSON_SENTINEL;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : ALL_LESSON_SENTINEL;
}

/** نرخ برد دوئل آنلاین در کتاب جاری (برای تنظیم مهارت ربات پس از ۳ بازی) */
export function calcDuelWinRate(wins: number, plays: number): number | null {
  return plays < 3 ? null : Math.min(1, Math.max(0, wins / plays));
}
