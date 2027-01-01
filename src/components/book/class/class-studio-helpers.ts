/**
 * لایه منطق خالص استودیو کلاس مجازی (Virtual Classroom, Assignments & Live Quiz Studio):
 *  • تحلیل وضعیت اعضای کلاس و شناسایی دانش‌آموزان نیازمند توجه یا پیشتاز
 *  • فیلتر و مرتب‌سازی فهرست اعضا بر اساس تب انتخابی معلم
 *  • تعیین مقصد ناوبری مستقیم تکالیف دانش‌آموز (پرش یک‌کلیکی به مرور درس یا آزمون)
 *  • الگوهای آماده یک‌کلیکی برای ثبت تکلیف و ارسال اعلان توسط معلم
 */

import type { NavView } from "@/lib/nav-store";
import type { ClassAssignment, ClassMember } from "@/lib/class-store";

export type RosterFilterMode = "all" | "needs-attention" | "top";

export interface RosterInsights {
  totalCount: number;
  activeCount: number;
  needsAttentionCount: number;
  topCount: number;
}

export interface AssignmentActionTarget {
  section: NavView;
  chapter: number | null;
  label: string;
}

export interface AssignmentPreset {
  id: string;
  label: string;
  title: string;
  kind: "review" | "quiz";
  lesson?: number;
  questionCount?: number;
}

export const TEACHER_ASSIGNMENT_PRESETS: readonly AssignmentPreset[] = [
  {
    id: "rev-l1",
    label: "مرور درس ۱",
    title: "واژگان درس ۱ را با فلش‌کارت مرور کن",
    kind: "review",
    lesson: 1,
  },
  {
    id: "rev-l2",
    label: "مرور درس ۲",
    title: "واژگان درس ۲ را با فلش‌کارت مرور کن",
    kind: "review",
    lesson: 2,
  },
  {
    id: "quiz-10",
    label: "آزمون ۱۰ سؤالی",
    title: "آزمون ۱۰ سؤالی واژگان و گرامر را انجام بده",
    kind: "quiz",
    questionCount: 10,
  },
  {
    id: "quiz-20",
    label: "آزمون ۲۰ سؤالی",
    title: "آزمون جامع ۲۰ سؤالی آماده باش",
    kind: "quiz",
    questionCount: 20,
  },
];

export const TEACHER_NOTIFICATION_PRESETS: readonly { id: string; label: string; text: string }[] = [
  {
    id: "live-soon",
    label: "شروع آزمون زنده",
    text: "بچه‌ها آماده باشید؛ آزمون زنده تا چند لحظه دیگر شروع می‌شود.",
  },
  {
    id: "homework-rem",
    label: "یادآوری تکالیف",
    text: "لطفاً تکالیف باز کلاس را تا پایان امروز تکمیل و ثبت کنید.",
  },
  {
    id: "praise",
    label: "تشویق کلاس",
    text: "خسته نباشید؛ مشارکت و امتیازهای این هفته کلاس عالی بود.",
  },
];

export function isMemberNeedingAttention(m: ClassMember): boolean {
  if (m.attempts7d === 0 && m.assignmentsDone === 0) return true;
  if (m.avgScore7d != null && m.avgScore7d < 55) return true;
  return false;
}

export function isTopPerformerMember(m: ClassMember): boolean {
  if (m.avgScore7d != null && m.avgScore7d >= 75 && (m.attempts7d >= 1 || m.assignmentsDone >= 1)) {
    return true;
  }
  return m.assignmentsDone >= 2 && (m.avgScore7d == null || m.avgScore7d >= 70);
}

export function deriveRosterInsights(members: readonly ClassMember[]): RosterInsights {
  let activeCount = 0;
  let needsAttentionCount = 0;
  let topCount = 0;

  for (const m of members) {
    if (m.attempts7d > 0 || m.assignmentsDone > 0) activeCount += 1;
    if (isMemberNeedingAttention(m)) needsAttentionCount += 1;
    if (isTopPerformerMember(m)) topCount += 1;
  }

  return {
    totalCount: members.length,
    activeCount,
    needsAttentionCount,
    topCount,
  };
}

export function filterRosterMembers(
  members: readonly ClassMember[],
  filter: RosterFilterMode,
): ClassMember[] {
  if (filter === "needs-attention") {
    return members
      .filter(isMemberNeedingAttention)
      .sort((a, b) => (a.avgScore7d ?? -1) - (b.avgScore7d ?? -1));
  }
  if (filter === "top") {
    return members
      .filter(isTopPerformerMember)
      .sort((a, b) => (b.avgScore7d ?? 0) - (a.avgScore7d ?? 0) || b.assignmentsDone - a.assignmentsDone);
  }
  return [...members];
}

export function resolveAssignmentAction(
  assignment: Pick<ClassAssignment, "kind" | "lesson" | "questionCount">,
): AssignmentActionTarget {
  if (assignment.kind === "quiz") {
    return {
      section: "quiz",
      chapter: assignment.lesson && assignment.lesson > 0 ? assignment.lesson : null,
      label: "شروع آزمون",
    };
  }
  const chapter = assignment.lesson && assignment.lesson > 0 ? assignment.lesson : null;
  return {
    section: "review",
    chapter,
    label: chapter ? `مرور درس ${chapter}` : "شروع مرور",
  };
}
