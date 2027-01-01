import { todayKey } from "@/lib/daily-store";
import { recordTextRead } from "@/lib/goal-store";
import { localDayNumber } from "@/lib/local-day-math";
import { faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";

export interface DailyMissionStep {
  id: "vocab" | "texts" | "quiz";
  stepNumber: 1 | 2 | 3;
  title: string;
  subtitle: string;
  done: boolean;
  progressLabel: string;
  targetView: ViewId;
}

export interface DailyMissionState {
  steps: [DailyMissionStep, DailyMissionStep, DailyMissionStep];
  completedCount: number;
  progressPct: number;
  nextStep: DailyMissionStep | null;
  isAllDone: boolean;
}

const DAILY_TEXT_STORAGE_PREFIX = "visionone:daily-text-read:";
export const DAILY_TEXT_READ_EVENT = "visionone:daily-text-read";

function localDayFromDateKey(dateKey: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return localDayNumber();
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000);
}

export function hasReadTextToday(bookId?: string | null, dateKey = todayKey()): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${DAILY_TEXT_STORAGE_PREFIX}${bookId ?? "default"}`) === dateKey;
  } catch {
    return false;
  }
}

export function markDailyTextRead(bookId?: string | null, dateKey = todayKey()): void {
  if (typeof window === "undefined") return;
  try {
    const key = `${DAILY_TEXT_STORAGE_PREFIX}${bookId ?? "default"}`;
    const alreadyRead = window.localStorage.getItem(key) === dateKey;
    window.localStorage.setItem(key, dateKey);
    if (!alreadyRead) {
      try {
        recordTextRead(1, localDayFromDateKey(dateKey));
      } catch {
        /* ignore in minimal test shims */
      }
    }
    if (typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new Event(DAILY_TEXT_READ_EVENT));
    }
  } catch {
    /* ignore */
  }
}

export function subscribeDailyTextRead(cb: () => void): () => void {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return () => {};
  window.addEventListener(DAILY_TEXT_READ_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(DAILY_TEXT_READ_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** محاسبهٔ خالص وضعیت «برنامهٔ ۵ دقیقه‌ای امروز» (Guided 3-Step Daily Loop) */
export function computeDailyMissionState(input: {
  todayWordsCount: number;
  srsDoneToday: number;
  textReadToday: boolean;
  quizDoneToday: boolean;
}): DailyMissionState {
  const vocabTotal = Math.max(0, input.todayWordsCount) + Math.max(0, input.srsDoneToday);
  const vocabDone = vocabTotal >= 5;
  const vocabCapped = Math.min(5, vocabTotal);

  const steps: [DailyMissionStep, DailyMissionStep, DailyMissionStep] = [
    {
      id: "vocab",
      stepNumber: 1,
      title: "گام ۱: مرور ۵ واژه در فلش‌کارت / SRS",
      subtitle: "تقویت حافظهٔ بلندمدت با مرور سریع واژه‌های کلیدی",
      done: vocabDone,
      progressLabel: `${faNum(vocabCapped)} از ${faNum(5)} واژه`,
      targetView: "flashcards",
    },
    {
      id: "texts",
      stepNumber: 2,
      title: "گام ۲: خواندن ۱ متن یا دیالوگ",
      subtitle: "دیدن واژگان و گرامر در بافت طبیعی داستان یا مکالمه",
      done: input.textReadToday,
      progressLabel: input.textReadToday ? "مطالعه شد" : "۱ متن کوتاه",
      targetView: "texts",
    },
    {
      id: "quiz",
      stepNumber: 3,
      title: "گام ۳: حل ۱ نوبت آزمون یا چالش",
      subtitle: "تثبیت یادگیری با پاسخ به تست‌های چهارگزینه‌ای یا چالش روزانه",
      done: input.quizDoneToday,
      progressLabel: input.quizDoneToday ? "تکمیل شد" : "۱ نوبت آزمون/چالش",
      targetView: "quiz",
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  return {
    steps,
    completedCount,
    progressPct: Math.round((completedCount / 3) * 100),
    nextStep: steps.find((s) => !s.done) ?? null,
    isAllDone: completedCount === 3,
  };
}
