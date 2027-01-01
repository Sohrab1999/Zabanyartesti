import { setName } from "@/lib/name-store";
import { NAME_KEY, ROUND_TIME, type DuelQuestion, type DuelReviewEntry, type FinishedEvent } from "./engine";

const ROUND_MS = ROUND_TIME * 1000;
const BASE_POINTS = 10;
const MAX_SPEED_BONUS = 5;

/** امتیاز استاندارد یک دور دوئل محلی برای مقایسهٔ منصفانه در چالش نوبتی (۱۰ امتیاز پایه + ۰ تا ۵ بونوس سرعت) */
export function calcLocalRoundPoints(correct: boolean, elapsedMs: number): number {
  if (!correct) return 0;
  const remainingMs = Math.max(0, ROUND_MS - Math.max(0, elapsedMs));
  const speedBonus = Math.min(MAX_SPEED_BONUS, Math.max(0, Math.round((remainingMs / ROUND_MS) * MAX_SPEED_BONUS)));
  return BASE_POINTS + speedBonus;
}

/** تبدیل نتیجهٔ پایان دوئل محلی با ربات به ساختار استاندارد FinishedEvent برای سرویس چالش نوبتی */
export function buildLocalChallengeFinishedEvent(input: {
  name1: string;
  name2: string;
  wins1: number;
  wins2: number;
  matchSecs: number;
  reviewLog: readonly DuelReviewEntry[];
  p1Deltas: readonly number[];
}): FinishedEvent {
  const creatorScore = input.p1Deltas.reduce((sum, d) => sum + Math.max(0, d), 0);
  const creatorCorrect = input.p1Deltas.filter((d) => d > 0).length;
  const packSummary: DuelQuestion[] = input.reviewLog.map((entry) => ({
    id: entry.id,
    text: entry.text,
    options: [...entry.options],
    answer: entry.answer,
    lesson: entry.lesson,
    category: entry.category,
  }));

  return {
    finalScores: [
      { id: "local_me", name: input.name1, score: creatorScore, correct: creatorCorrect },
      { id: "local_bot", name: input.name2, score: input.wins2 * BASE_POINTS, correct: input.wins2 },
    ],
    packSummary,
    duration: Math.max(1, input.matchSecs),
  };
}

/** خواندن نام همگام‌شدهٔ دوئل از localStorage (مشترک بین آرنای دوئل و دوئل دونفره) */
export function readSyncedDuelName(): string | null {
  try {
    const stored = localStorage.getItem(NAME_KEY);
    return stored && stored.trim().length > 0 ? stored : null;
  } catch {
    return null;
  }
}

/** ذخیرهٔ هم‌زمان نام در کلید اختصاصی دوئل و استور سراسری نام کاربر */
export function writeSyncedDuelName(raw: string): void {
  try {
    localStorage.setItem(NAME_KEY, raw);
  } catch {
    /* noop */
  }
  const clean = raw.trim();
  if (clean.length > 0 && clean !== "بازیکن" && clean !== "بازیکن ۱") {
    try {
      setName(clean);
    } catch {
      /* noop */
    }
  }
}
