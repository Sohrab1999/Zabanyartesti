/**
 * منطق خالص هدف روزانه و امتیاز یکپارچهٔ مطالعه.
 * امتیاز روزانه ترکیبی منصفانه از واژگان جدید، جلسات آزمون/بازی و مرور SRS است.
 */

/** نگهداری حداکثر ۲۰۰ روز اخیر (بیش از ۲۶ هفته برای تقویم فعالیت دسکتاپ) */
export const LOG_KEEP = 200;

/** وزن هر جلسهٔ آزمون/بازی/دفتر خطا در امتیاز هدف روزانه */
export const SESSION_POINT_WEIGHT = 3;

/** وزن مطالعهٔ هر متن/مکالمه در امتیاز هدف روزانه */
export const TEXT_POINT_WEIGHT = 2;

export interface GoalData {
  /** هدف امتیاز/واژه در روز (پیش‌فرض ۱۰) */
  goal: number;
  /** localDay -> واژه‌های یادگرفته‌شده در آن روز */
  log: Record<number, string[]>;
  /** localDay -> تعداد جلسات آزمون/بازی کامل‌شده در آن روز */
  sessionLog: Record<number, number>;
  /** localDay -> تعداد کارت‌های مرور SRS در آن روز */
  srsLog: Record<number, number>;
  /** localDay -> تعداد متن/مکالمه‌های خوانده‌شده در آن روز */
  textLog?: Record<number, number>;
}

export interface WeekDayPoint {
  day: number;
  /** مجموع امتیاز فعالیت آن روز (برای سازگاری با نوار ۷روزه و رنگ‌بندی هدف) */
  count: number;
  words: number;
  sessions: number;
  srs: number;
  texts: number;
  points: number;
}

export interface DailyGoalSnapshot {
  goal: number;
  /** تعداد واژه‌های جدید یادگرفته‌شدهٔ امروز */
  todayCount: number;
  /** تعداد جلسات آزمون/بازی امروز */
  todaySessions: number;
  /** تعداد مرورهای SRS امروز */
  todaySrs: number;
  /** تعداد متن/مکالمه‌های خوانده‌شدهٔ امروز */
  todayTexts: number;
  /** امتیاز یکپارچهٔ امروز: واژگان + (جلسات × ۳) + مرور SRS + (متن × ۲) */
  todayPoints: number;
  todayWords: string[];
  /** درصد پیشرفت بر پایهٔ امتیاز یکپارچهٔ امروز (۰ تا ۱۰۰) */
  pct: number;
  /** آیا هدف امروز برآورده شده است؟ */
  goalMet: boolean;
  /** خلاصهٔ ۷ روز اخیر منتهی به امروز */
  week: WeekDayPoint[];
}

export const EMPTY_GOAL: GoalData = {
  goal: 10,
  log: {},
  sessionLog: {},
  srsLog: {},
  textLog: {},
};

/** حفظ حداکثر `keep` روز اخیر در هر دیکشنری لاگ روزانه */
export function trimDayLog<T>(
  obj: Record<number, T>,
  keep: number = LOG_KEEP,
): Record<number, T> {
  const entries = Object.entries(obj);
  if (entries.length <= keep) return obj;
  entries.sort((a, b) => Number(b[0]) - Number(a[0]));
  return Object.fromEntries(entries.slice(0, keep));
}

/** محاسبهٔ امتیاز یک روز مشخص (منبع حقیقت واحد برای حلقهٔ هدف و تقویم فعالیت) */
export function computeDayPoints(
  words: number,
  sessions: number,
  srs: number,
  texts: number = 0,
): number {
  const w = Math.max(0, words);
  const s = Math.max(0, sessions);
  const r = Math.max(0, srs);
  const t = Math.max(0, texts);
  return w + s * SESSION_POINT_WEIGHT + r + t * TEXT_POINT_WEIGHT;
}

/** محاسبهٔ خالص اسنپ‌شات هدف روزانه و نوار ۷ روز اخیر */
export function computeDailyGoalSnapshot(
  data: GoalData,
  today: number,
  liveSrsDoneToday: number = 0,
): DailyGoalSnapshot {
  const goal = Math.max(1, data.goal || 10);
  const todayWords = data.log[today] ?? [];
  const todayCount = todayWords.length;
  const todaySessions = data.sessionLog[today] ?? 0;
  const storedTodaySrs = data.srsLog?.[today] ?? 0;
  const todaySrs = Math.max(storedTodaySrs, Math.max(0, liveSrsDoneToday));
  const todayTexts = data.textLog?.[today] ?? 0;
  const todayPoints = computeDayPoints(todayCount, todaySessions, todaySrs, todayTexts);

  const week: WeekDayPoint[] = Array.from({ length: 7 }, (_, i) => {
    const day = today - (6 - i);
    const words = data.log[day]?.length ?? 0;
    const sessions = data.sessionLog[day] ?? 0;
    const srs = day === today ? todaySrs : (data.srsLog?.[day] ?? 0);
    const texts = data.textLog?.[day] ?? 0;
    const points = computeDayPoints(words, sessions, srs, texts);
    return { day, count: points, words, sessions, srs, texts, points };
  });

  return {
    goal,
    todayCount,
    todaySessions,
    todaySrs,
    todayTexts,
    todayPoints,
    todayWords,
    pct: Math.min(100, Math.round((todayPoints / goal) * 100)),
    goalMet: todayPoints >= goal,
    week,
  };
}
