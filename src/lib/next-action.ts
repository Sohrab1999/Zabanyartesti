import type { ClassRole } from "./class-store";
import {
  estimateActionMinutes,
  type ActionInputs,
  type MissionInput,
  type NextAction,
  type NextActionId,
  type OpenAssignmentInput,
  type RankedNextAction,
} from "./next-action-types";

export * from "./next-action-types";

function toCount(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function toBool(v: unknown): boolean {
  return v === true;
}

function toList<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function isoTimeOf(v: unknown): number | null {
  if (typeof v !== "string" || v.length === 0) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
}

export type SrsStateLike = Readonly<{ reps?: unknown; dueAt?: unknown }>;

export function countDueSrsCards(
  items: Readonly<Record<string, SrsStateLike>> | null | undefined,
  now: number,
): number {
  if (!items) return 0;
  let due = 0;
  for (const st of Object.values(items)) {
    if (!st || typeof st !== "object") continue;
    const reps = Number(st.reps);
    const dueAt = Number(st.dueAt);
    if (Number.isFinite(reps) && reps > 0 && Number.isFinite(dueAt) && dueAt <= now) due++;
  }
  return due;
}

function pickAssignment(list: unknown): OpenAssignmentInput | null {
  const items = toList<OpenAssignmentInput>(list).filter(
    (it): it is OpenAssignmentInput => !!it && typeof it === "object",
  );
  if (items.length === 0) return null;

  const decorated = items.map((it) => ({
    it,
    due: isoTimeOf(it.dueAt),
    created: isoTimeOf(it.createdAt),
  }));

  decorated.sort((a, b) => {
    if (a.due !== b.due) {
      if (a.due === null) return 1;
      if (b.due === null) return -1;
      return a.due - b.due;
    }
    if (a.created !== null && b.created !== null && a.created !== b.created) {
      return b.created - a.created;
    }
    return 0;
  });

  return decorated[0]?.it ?? null;
}

/**
 * رتبه‌بندی هوشمند تمام اقدام‌های ممکن برای «صف اولویت‌دار v2».
 * خروجی هرگز خالی نیست و همواره شامل زمان تقریبی (دقیقه) و رتبهٔ اولویت است.
 */
export function rankNextActions(inputs: ActionInputs): RankedNextAction[] {
  const role: ClassRole | null =
    inputs.classRole === "student" ? "student" : inputs.classRole === "teacher" ? "teacher" : null;
  const live = toBool(inputs.liveActive);
  const dueCount = toCount(inputs.dueCount);
  const goalRemaining = toCount(inputs.goalRemaining);
  const mistakeCount = toCount(inputs.mistakeCount);
  const dailyDone = toBool(inputs.dailyDoneToday);
  const weeklyDone = toBool(inputs.weeklyDoneThisWeek);
  const now = Number.isFinite(Number(inputs.now)) ? Number(inputs.now) : 0;

  const openAssignment = role === "student" ? pickAssignment(inputs.openAssignments) : null;
  const activeStudentSession = role === "student" && (live || openAssignment !== null);

  const hasPriorActivity =
    toCount(inputs.attemptsCount) > 0 ||
    toCount(inputs.dailyTotalDone) > 0 ||
    toCount(inputs.weeklyTotalDone) > 0 ||
    toCount(inputs.streak?.best) > 0 ||
    toCount(inputs.streak?.count) > 0 ||
    dueCount > 0 ||
    mistakeCount > 0 ||
    dailyDone ||
    weeklyDone;

  const isFresh = toBool(inputs.freshUser) && !hasPriorActivity && !activeStudentSession;
  const candidates: NextAction[] = [];

  if (isFresh) {
    candidates.push({ id: "welcome", target: "quiz" });
  }

  if (role === "student") {
    if (live) candidates.push({ id: "live-quiz", target: "class" });
    if (openAssignment) {
      const due = isoTimeOf(openAssignment.dueAt);
      candidates.push({
        id: "assignment",
        target: "class",
        title: String(openAssignment.title ?? ""),
        dueAt: typeof openAssignment.dueAt === "string" ? openAssignment.dueAt : null,
        overdue: due !== null && due < now,
      });
    }
  }

  if (dueCount > 0) candidates.push({ id: "srs-due", target: "review", count: dueCount });

  const streak = inputs.streak;
  const localHour = Number.isFinite(Number(inputs.localHour))
    ? Math.max(0, Math.min(23, Math.floor(Number(inputs.localHour))))
    : new Date(now).getHours();
  if (
    streak &&
    toCount(streak.count) >= 2 &&
    !toBool(streak.doneToday) &&
    (streak.isAtRisk ?? true) &&
    localHour >= 17
  ) {
    const hoursLeft = Number.isFinite(Number(inputs.hoursUntilMidnight))
      ? Math.max(1, Math.ceil(Number(inputs.hoursUntilMidnight)))
      : Math.max(1, 24 - localHour);
    candidates.push({
      id: "streak-at-risk",
      target: dailyDone ? "flashcards" : "quiz",
      streakCount: toCount(streak.count),
      freezes: toCount(streak.freezes),
      hoursLeft,
    });
  }

  if (goalRemaining > 0) candidates.push({ id: "daily-goal", target: "flashcards", remaining: goalRemaining });
  if (mistakeCount > 0) candidates.push({ id: "mistakes", target: "notebook", count: mistakeCount });

  const missions = toList<MissionInput>(inputs.missions).filter(
    (m): m is MissionInput => !!m && typeof m === "object",
  );
  const claimable = missions.find((m) => m.done === true && m.claimed !== true);
  if (claimable) {
    candidates.push({ id: "mission", target: "rewards", title: String(claimable.title ?? ""), claimable: true });
  } else {
    const incomplete = missions.find((m) => m.done !== true);
    if (incomplete) {
      candidates.push({ id: "mission", target: "rewards", title: String(incomplete.title ?? ""), claimable: false });
    }
  }

  if (!dailyDone && !isFresh) candidates.push({ id: "daily-challenge", target: "quiz" });
  if (!weeklyDone) candidates.push({ id: "weekly-challenge", target: "quiz" });
  candidates.push({ id: "continue", target: "contents" });

  const snoozed = new Set<NextActionId>(
    toList<NextActionId>(inputs.snoozedIds).filter((id) => id !== "live-quiz"),
  );
  const filtered = snoozed.size > 0 ? candidates.filter((a) => !snoozed.has(a.id)) : candidates;
  const effective = filtered.length > 0 ? filtered : candidates;

  return effective.map((action, idx) => ({
    ...action,
    estimatedMinutes: estimateActionMinutes(action),
    priority: idx + 1,
  }));
}

/** پوشش سازگار با نسخهٔ ۱ برای تمام تست‌ها و مصرف‌کنندگان قبلی */
export function pickNextAction(inputs: ActionInputs): NextAction {
  const top = rankNextActions(inputs)[0];
  const { estimatedMinutes, priority, ...plain } = top;
  void estimatedMinutes;
  void priority;
  return plain;
}
