/**
 * منطق خالص و ذخیره‌سازی بهترین رکورد روزانهٔ بورد `daily-seeded` + سازندهٔ خلاصهٔ متنی اشتراک‌گذاری — گام ۴.۴.
 */

import { faNum, fmtTime, notifyGameData } from "../shared";
import { todayBoardSeed } from "./boards-catalog";

export interface DailySeededRecord {
  /** بذر قطعی روز (`YYYYMMDD`) */
  seed: number;
  /** تعداد حرکت (پرتاب تاس تا پایان) — کمتر بهتر است */
  moves: number;
  /** ستاره‌های پایان مسابقه (۱ تا ۳) — بیشتر بهتر است */
  stars: number;
  /** ستاره‌های جمع‌آوری‌شده روی خانه‌های ویژهٔ تخته */
  boardStars: number;
  /** مدت مسابقه به ثانیه */
  secs: number;
  updatedAt: number;
}

export function getDailyRecordKey(bookId: string): string {
  return `visionone:snakes:daily-best:${bookId || "default"}`;
}

/** مقایسهٔ دو رکورد روزانه: اول ستارهٔ بیشتر، سپس حرکت کمتر، و در نهایت زمان کمتر */
export function isBetterDailyRecord(
  candidate: Pick<DailySeededRecord, "seed" | "stars" | "moves" | "secs">,
  prev: DailySeededRecord | null,
): boolean {
  if (!prev || prev.seed !== candidate.seed) return true;
  if (candidate.stars !== prev.stars) return candidate.stars > prev.stars;
  if (candidate.moves !== prev.moves) return candidate.moves < prev.moves;
  return candidate.secs < prev.secs;
}

export function isValidDailyRecord(raw: unknown): raw is DailySeededRecord {
  if (!raw || typeof raw !== "object") return false;
  const r = raw as Partial<DailySeededRecord>;
  return (
    typeof r.seed === "number" &&
    Number.isFinite(r.seed) &&
    r.seed > 0 &&
    typeof r.moves === "number" &&
    r.moves >= 0 &&
    typeof r.stars === "number" &&
    r.stars >= 1 &&
    r.stars <= 3 &&
    typeof r.boardStars === "number" &&
    r.boardStars >= 0 &&
    typeof r.secs === "number" &&
    r.secs >= 0
  );
}

/** خواندن بهترین رکورد امروز (اگر بذر ذخیره‌شده متعلق به روز دیگری باشد null برمی‌گرداند) */
export function loadDailySeededRecord(
  bookId: string,
  expectedSeed: number = todayBoardSeed(),
): DailySeededRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getDailyRecordKey(bookId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDailyRecord(parsed) || parsed.seed !== expectedSeed) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** ذخیرهٔ رکورد جدید در صورت بهتر بودن از رکورد فعلی همان روز */
export function recordDailySeededAttempt(
  bookId: string,
  candidate: Omit<DailySeededRecord, "updatedAt">,
): { record: DailySeededRecord; isNewBest: boolean } {
  const prev = loadDailySeededRecord(bookId, candidate.seed);
  if (!isBetterDailyRecord(candidate, prev) && prev) {
    return { record: prev, isNewBest: false };
  }
  const next: DailySeededRecord = { ...candidate, updatedAt: Date.now() };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(getDailyRecordKey(bookId), JSON.stringify(next));
      notifyGameData();
    } catch {
      /* localStorage در دسترس نیست */
    }
  }
  return { record: next, isNewBest: true };
}

/** تبدیل بذر روزانه (YYYYMMDD) به شناسهٔ خوانای فارسی بدون جداکنندهٔ هزارگان (مثلاً ۲۰۲۶-۱۲-۰۳) */
export function formatDailySeed(seed: number): string {
  const digits = String(Math.max(0, Math.trunc(seed)));
  const faDigits = digits.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);
  if (faDigits.length === 8) {
    return `${faDigits.slice(0, 4)}-${faDigits.slice(4, 6)}-${faDigits.slice(6, 8)}`;
  }
  return faDigits;
}

/** تولید خلاصهٔ متنی خوانا و استاندارد برای اشتراک‌گذاری نتیجهٔ چالش روزانه با هم‌کلاسی‌ها */
export function formatDailyShareSummary(params: {
  seed: number;
  winnerName: string;
  humanWon: boolean;
  stars: number;
  moves: number;
  secs: number;
  boardStars: number;
  laddersUp: number;
  snakesDown: number;
  correct: number;
  asked: number;
}): string {
  const starsSafe = Math.max(1, Math.min(3, Math.round(params.stars)));
  const starsVisual = "★".repeat(starsSafe) + "☆".repeat(3 - starsSafe);
  const acc = params.asked > 0 ? Math.round((params.correct / params.asked) * 100) : 0;
  const outcome = params.humanWon ? `پیروزی (${params.winnerName})` : `پایان دور (برنده: ${params.winnerName})`;
  const lines = [
    `مار و پله واژگانی — هزارتوی روزانه #${formatDailySeed(params.seed)}`,
    `نتیجه: ${outcome} | ${starsVisual}`,
    `حرکت‌ها: ${faNum(params.moves)} تاس | زمان: ${fmtTime(params.secs)} | دقت: ${faNum(acc)}٪`,
    `ستاره‌های تخته: ${faNum(params.boardStars)} | پله: ${faNum(params.laddersUp)} | مار: ${faNum(params.snakesDown)}`,
    "روی همین بورد روزانه رکورد من را امتحان کن!",
  ];
  return lines.join("\n");
}
