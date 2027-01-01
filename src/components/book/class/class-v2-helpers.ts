/**
 * لایه منطق خالص نسل دوم استودیو کلاس مجازی (Phase 1 — v2):
 *  • مهلت سریع تکالیف (`buildQuickDueIso` و `describeDueStatus`)
 *  • خلاصه عملکرد شخصی دانش‌آموز در آزمون زنده (`summarizeLiveAnswers`)
 *  • نگاشت عنوان کتاب کلاس از رجیستری `BOOKS` (`resolveClassBookLabel`)
 *  • فیلتر و پیشرفت تکالیف دانش‌آموز + ساخت پیام مرور واژه‌های مشکل‌دار
 */

import { BOOKS } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import type { ClassAssignment } from "@/lib/class-types";
import { faNum } from "@/lib/utils";

export type QuickDuePreset = "none" | "tomorrow" | "3d" | "7d";

export const QUICK_DUE_PRESETS: readonly { id: QuickDuePreset; label: string; days: number }[] = [
  { id: "none", label: "بدون مهلت", days: 0 },
  { id: "tomorrow", label: "فردا", days: 1 },
  { id: "3d", label: "۳ روز دیگر", days: 3 },
  { id: "7d", label: "۱ هفته دیگر", days: 7 },
];

export function buildQuickDueIso(preset: QuickDuePreset, nowMs = Date.now()): string | null {
  const entry = QUICK_DUE_PRESETS.find((p) => p.id === preset);
  if (!entry || entry.days <= 0) return null;
  const target = new Date(nowMs);
  target.setDate(target.getDate() + entry.days);
  target.setHours(23, 59, 0, 0);
  return target.toISOString();
}

export interface DueStatusInfo {
  state: "none" | "overdue" | "soon" | "upcoming";
  label: string;
}

export function describeDueStatus(dueAt: string | null | undefined, nowMs = Date.now()): DueStatusInfo {
  if (!dueAt) return { state: "none", label: "" };
  const dueMs = Date.parse(dueAt);
  if (!Number.isFinite(dueMs)) return { state: "none", label: "" };
  const diffMs = dueMs - nowMs;
  if (diffMs < 0) return { state: "overdue", label: "مهلت گذشته" };
  const hours = Math.ceil(diffMs / (60 * 60 * 1000));
  if (hours <= 24) {
    return { state: "soon", label: hours <= 1 ? "کمتر از ۱ ساعت مانده" : `${faNum(hours)} ساعت مانده` };
  }
  const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  return { state: "upcoming", label: `${faNum(days)} روز مانده` };
}

export interface LiveAnswerSummary {
  answered: number;
  correct: number;
  totalQuestions: number;
  accuracy: number;
  avgSeconds: number | null;
}

export function summarizeLiveAnswers(
  answers: Record<number, { choice: number; correct: boolean; ms?: number }>,
  totalQuestions: number,
): LiveAnswerSummary {
  const values = Object.values(answers);
  const answered = values.length;
  const correct = values.filter((a) => a.correct).length;
  const denom = Math.max(totalQuestions, answered, 0);
  const accuracy = denom > 0 ? Math.round((correct / denom) * 100) : 0;
  const timed = values.map((a) => a.ms).filter((ms): ms is number => typeof ms === "number" && Number.isFinite(ms));
  const avgSeconds =
    timed.length > 0 ? Number((timed.reduce((s, m) => s + m, 0) / timed.length / 1000).toFixed(1)) : null;
  return { answered, correct, totalQuestions: denom, accuracy, avgSeconds };
}

const BOOK_MAP = new Map(BOOKS.map((b) => [b.id, b]));

export function resolveClassBookId(bookId: string | null | undefined): BookId | null {
  if (!bookId) return null;
  const hit = BOOK_MAP.get(bookId as BookId);
  return hit ? hit.id : null;
}

export function resolveClassBookLabel(bookId: string | null | undefined): string {
  if (!bookId) return "ویژن وان — پایه دهم";
  const hit = BOOK_MAP.get(bookId as BookId);
  return hit ? `${hit.title} — ${hit.gradeLabel}` : bookId;
}

export type StudentAssignmentFilter = "all" | "open" | "done";

export function filterStudentAssignments(
  assignments: readonly ClassAssignment[],
  filter: StudentAssignmentFilter,
): ClassAssignment[] {
  if (filter === "open") return assignments.filter((a) => !a.done);
  if (filter === "done") return assignments.filter((a) => a.done);
  return [...assignments];
}

export function summarizeStudentAssignments(assignments: readonly ClassAssignment[]) {
  const total = assignments.length;
  const done = assignments.filter((a) => a.done).length;
  const open = total - done;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, open, done, percent };
}

export function buildProblemReviewMessage(words: readonly { content: string; count: number }[]): string {
  const picked = words
    .map((w) => w.content.trim())
    .filter(Boolean)
    .slice(0, 5);
  if (picked.length === 0) return "";
  return `یادآوری مرور واژه‌های پرتکرار خطای کلاس: ${picked.join("، ")} — لطفاً قبل از جلسه بعد مرور کنید.`;
}
