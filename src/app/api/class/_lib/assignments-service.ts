/**
 * سرویس اعتبارسنجی و منطق دامنهٔ تکالیف کلاس مجازی.
 * تفکیک‌شده از `src/app/api/class/[code]/assignments/route.ts` برای رعایت اصل تک‌مسئولیتی (SRP).
 */

import { cleanKey, isValidKey } from "./state";

export interface CreateAssignmentInput {
  teacherKey: string;
  title: string;
  kind: "quiz" | "review";
  lesson: number | null;
  questionCount: number | null;
  dueAt: Date | null;
}

export interface CompleteAssignmentInput {
  studentKey: string;
  assignmentId: string;
  score: number | null;
}

/** تبدیل به عدد صحیح؛ ورودی نامعتبر = null */
export function toIntOrNull(v: unknown): number | null {
  const n =
    typeof v === "number"
      ? v
      : typeof v === "string" && v.trim() !== ""
        ? Number(v)
        : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

export const MAX_ASSIGNMENT_LESSON = 50;

/** اعتبارسنجی بدنهٔ ساخت تکلیف توسط معلم */
export function parseCreateAssignmentBody(
  raw: unknown,
): { ok: true; data: CreateAssignmentInput } | { ok: false; error: string } {
  const body = (raw ?? {}) as Record<string, unknown>;
  const teacherKey = cleanKey(typeof body.teacherKey === "string" ? body.teacherKey : "");
  if (!isValidKey(teacherKey)) {
    return { ok: false, error: "کلید معلم نامعتبر است" };
  }

  const title = typeof body.title === "string" ? body.title.trim().replace(/\s+/g, " ") : "";
  if (title.length < 3 || title.length > 80) {
    return { ok: false, error: "عنوان تکلیف باید بین ۳ تا ۸۰ نویسه باشد" };
  }

  const rawKind = typeof body.kind === "string" ? body.kind.trim().toLowerCase() : "";
  const kind = rawKind === "quiz" ? "quiz" : rawKind === "review" ? "review" : null;
  if (!kind) {
    return { ok: false, error: "نوع تکلیف باید review یا quiz باشد" };
  }

  let lesson: number | null = null;
  if (body.lesson !== undefined && body.lesson !== null && body.lesson !== "") {
    const n = toIntOrNull(body.lesson);
    if (n === null || n < 0 || n > MAX_ASSIGNMENT_LESSON) {
      return { ok: false, error: "شماره درس باید بین ۰ تا ۵۰ باشد" };
    }
    lesson = n;
  }

  let questionCount: number | null = null;
  if (
    kind === "quiz" &&
    body.questionCount !== undefined &&
    body.questionCount !== null &&
    body.questionCount !== ""
  ) {
    const n = toIntOrNull(body.questionCount);
    if (n === null || n < 5 || n > 50) {
      return { ok: false, error: "تعداد سؤال آزمون باید بین ۵ تا ۵۰ باشد" };
    }
    questionCount = n;
  }

  let dueAt: Date | null = null;
  if (typeof body.dueAt === "string" && body.dueAt.trim() !== "") {
    const d = new Date(body.dueAt);
    if (Number.isNaN(d.getTime())) {
      return { ok: false, error: "تاریخ موعد نامعتبر است" };
    }
    dueAt = d;
  }

  return {
    ok: true,
    data: { teacherKey, title, kind, lesson, questionCount, dueAt },
  };
}

/** اعتبارسنجی بدنهٔ ثبت انجام تکلیف توسط دانش‌آموز */
export function parseCompleteAssignmentBody(
  raw: unknown,
): { ok: true; data: CompleteAssignmentInput } | { ok: false; error: string } {
  const body = (raw ?? {}) as Record<string, unknown>;
  const studentKey = cleanKey(typeof body.studentKey === "string" ? body.studentKey : "");
  if (!isValidKey(studentKey)) {
    return { ok: false, error: "کلید دانش‌آموز نامعتبر است" };
  }

  const assignmentId =
    typeof body.assignmentId === "string" &&
    body.assignmentId.trim().length >= 1 &&
    body.assignmentId.trim().length <= 64
      ? body.assignmentId.trim()
      : null;
  if (!assignmentId) {
    return { ok: false, error: "شناسه تکلیف نامعتبر است" };
  }

  let score: number | null = null;
  if (body.score !== undefined && body.score !== null && body.score !== "") {
    const n = toIntOrNull(body.score);
    if (n !== null) score = Math.min(100, Math.max(0, n));
  }

  return { ok: true, data: { studentKey, assignmentId, score } };
}
