import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import type { VocabEntry } from "@/data/types";
import type { GameSessionTracker } from "../kit/telemetry";

/**
 * تایپ‌های «وردل ویژن» — تفکیک مکانیکی از wordle-game.tsx
 * (گام ۹ نقشهٔ docs/refactor-roadmap-2.md — پلی‌بوک games/fps/README.md)
 */

export type Phase = "setup" | "playing" | "done";
export type Mode = "daily" | "infinite";
/** فاز G2-d — طول واژهٔ حالت بی‌نهایت (روزانه همیشه ۵) */
export type WordLevel = 4 | 5 | 6;
/** حکم یک حرف بعد از ارسال حدس */
export type Verdict = "correct" | "present" | "absent";

/** وضعیت بازی روزانهٔ یک کتاب — در `visionone:wordle-daily:{bookId}` */
export interface DailyState {
  date: string;
  guesses: string[];
  status: "playing" | "won" | "lost";
  /** زمان تجمعی سپری‌شده در نشست‌های نیمه‌کارهٔ روزانه (ثانیه) */
  elapsedSecs?: number;
  /** مدت زمان نهایی ثبت‌شده پس از برد یا باخت روزانه (ثانیه) */
  durationSecs?: number;
  /** گارد idempotent برای تضمین ثبت یک‌بارهٔ Attempt/SRS/Streak/Plays */
  finalized?: boolean;
}

/** زنجیرهٔ برد پیاپی روزانه — در `visionone:wordle-streak:{bookId}` */
export interface DailyStreakState {
  /** تاریخ آخرین برد روزانه */
  date: string;
  streak: number;
}

/** رکورد بی‌نهایت — کمترین حدسِ برد */
export interface BestMoves {
  moves: number;
}

/** رکورد روزانه — طولانی‌ترین زنجیرهٔ برد پیاپی */
export interface BestScore {
  score: number;
}

/** اسنپ‌شات رکوردها برای نماها — اسکوپ ۵حرفی همان "infinite" قبلی است (سازگاری کلیدها) */
export interface MetaSnapshot {
  infBest: BestMoves | null;
  infBest4: BestMoves | null;
  infBest6: BestMoves | null;
  dailyBest: BestScore | null;
  streak: DailyStreakState | null;
  /** زنجیرهٔ فعال امروز (پس از اعمال انقضا و باخت روزانه) */
  activeStreak: number;
}

/** آمار تجمعی برد و توزیع حدس‌های ۱ تا ۶ به تفکیک کتاب */
export interface WordleBookStats {
  v: 1;
  played: number;
  won: number;
  dist: [number, number, number, number, number, number];
}

export interface UseWordleActionsArgs {
  activeBookId: string; activeDayKey: string; speed: number; wordLen: WordLevel;
  poolsByLen: Record<WordLevel, VocabEntry[]>; infinitePool: VocabEntry[];
  poolMap: Map<string, VocabEntry>; hardMode: boolean;
  dailyToday: DailyState | null; dailyAnswer: string;
  dailyPlayingView: boolean;
  activeLen: WordLevel; activeAnswer: string; activeCommitted: string[];
  inputRef: MutableRefObject<string>; setInput: Dispatch<SetStateAction<string>>;
  setGuesses: Dispatch<SetStateAction<string[]>>;
  setAnswer: Dispatch<SetStateAction<string>>;
  setRevealRow: Dispatch<SetStateAction<number>>;
  setFlipCols: Dispatch<SetStateAction<number>>;
  setShakeKey: Dispatch<SetStateAction<number>>;
  setIsRecord: Dispatch<SetStateAction<boolean>>;
  setFinalSecs: Dispatch<SetStateAction<number>>;
  setLiveMsg: Dispatch<SetStateAction<string>>;
  setDailyClosed: Dispatch<SetStateAction<boolean>>;
  setMode: Dispatch<SetStateAction<Mode>>;
  setPhase: Dispatch<SetStateAction<Phase>>;
  setExitAsk: Dispatch<SetStateAction<boolean>>;
  resume: () => void;
  locked: MutableRefObject<boolean>; timers: MutableRefObject<number[]>;
  startedAt: MutableRefObject<number>; baseElapsedRef: MutableRefObject<number>;
  pausedAccumRef: MutableRefObject<number>; pauseStartedRef: MutableRefObject<number>;
  recentWordsRef: MutableRefObject<Record<WordLevel, string[]>>;
  sessionRef: MutableRefObject<GameSessionTracker | null>;
}
