import type { ViewId } from "@/components/book/app-header";
import type { ClassRole } from "./class-store";

export type NextActionTarget = Extract<
  ViewId,
  "class" | "review" | "flashcards" | "notebook" | "rewards" | "quiz" | "contents"
>;

export const NEXT_ACTION_TARGETS: readonly NextActionTarget[] = [
  "class",
  "review",
  "flashcards",
  "notebook",
  "rewards",
  "quiz",
  "contents",
];

export type NextActionId =
  | "welcome"
  | "live-quiz"
  | "assignment"
  | "srs-due"
  | "streak-at-risk"
  | "daily-goal"
  | "mistakes"
  | "mission"
  | "daily-challenge"
  | "weekly-challenge"
  | "continue";

export type NextAction =
  | { id: "welcome"; target: "quiz" }
  | { id: "live-quiz"; target: "class" }
  | { id: "assignment"; target: "class"; title: string; dueAt: string | null; overdue: boolean }
  | { id: "srs-due"; target: "review"; count: number }
  | { id: "streak-at-risk"; target: "quiz" | "flashcards"; streakCount: number; freezes: number; hoursLeft: number }
  | { id: "daily-goal"; target: "flashcards"; remaining: number }
  | { id: "mistakes"; target: "notebook"; count: number }
  | { id: "mission"; target: "rewards"; title: string; claimable: boolean }
  | { id: "daily-challenge"; target: "quiz" }
  | { id: "weekly-challenge"; target: "quiz" }
  | { id: "continue"; target: "contents" };

export type RankedNextAction = NextAction & {
  estimatedMinutes: number;
  priority: number;
};

export interface OpenAssignmentInput {
  title: string;
  dueAt?: string | null;
  createdAt?: string | null;
}

export interface MissionInput {
  title: string;
  done?: boolean;
  claimed?: boolean;
}

export interface StreakActionInput {
  count: number;
  best?: number;
  doneToday: boolean;
  isAtRisk?: boolean;
  freezes: number;
}

export interface ActionInputs {
  freshUser: boolean;
  classRole: ClassRole | null;
  liveActive: boolean;
  openAssignments: OpenAssignmentInput[];
  dueCount: number;
  goalRemaining: number;
  mistakeCount: number;
  missions: MissionInput[];
  dailyDoneToday: boolean;
  weeklyDoneThisWeek: boolean;
  now: number;
  /** ورودی‌های ارتقایافتهٔ نسخهٔ v2 (اختیاری برای سازگاری کامل با تست‌های قبلی) */
  streak?: StreakActionInput;
  attemptsCount?: number;
  dailyTotalDone?: number;
  weeklyTotalDone?: number;
  /** ساعت محلی کاربر (۰ تا ۲۳) برای تشخیص هشدار عصرگاهی زنجیره */
  localHour?: number;
  /** ساعت باقی‌مانده تا نیمه‌شب محلی */
  hoursUntilMidnight?: number;
  /** شناسه‌های ردشدهٔ موقت در سشن فعلی */
  snoozedIds?: readonly NextActionId[];
}

export interface FreshUserSignals {
  learnedCount: number;
  srsCount: number;
  dailyTotalDone: number;
  weeklyTotalDone: number;
  attemptsCount: number;
  streakBest: number;
}

/** کاربر تنها زمانی کاملاً تازه‌وارد است که هیچ سابقه‌ای در هیچ‌یک از ۶ سیگنال یادگیری نداشته باشد */
export function isTrulyFreshUser(s: FreshUserSignals): boolean {
  return (
    s.learnedCount <= 0 &&
    s.srsCount <= 0 &&
    s.dailyTotalDone <= 0 &&
    s.weeklyTotalDone <= 0 &&
    s.attemptsCount <= 0 &&
    s.streakBest <= 0
  );
}

/** برآورد واقع‌گرایانهٔ زمان انجام هر پیشنهاد (دقیقه) */
export function estimateActionMinutes(action: NextAction): number {
  switch (action.id) {
    case "welcome":
    case "daily-challenge":
    case "streak-at-risk":
      return 2;
    case "weekly-challenge":
      return 4;
    case "live-quiz":
    case "assignment":
    case "continue":
      return 5;
    case "srs-due":
      return Math.min(10, Math.max(2, Math.ceil(action.count / 5)));
    case "daily-goal":
      return Math.min(8, Math.max(2, Math.ceil(action.remaining / 3)));
    case "mistakes":
      return Math.min(8, Math.max(2, Math.ceil(action.count / 3)));
    case "mission":
      return action.claimable ? 1 : 3;
  }
}
