import { db } from "@/lib/db";
import { normalizeBookId } from "../../_lib/book";
import {
  buildTeacherAnalytics,
  type TeacherMemberSummary,
  type TeacherProblemSummary,
} from "./teacher-analytics";

/**
 * منطق مشترک «کلاس مجازی» — فاز ۹، ۳۰ و ۷۹ نقشه راه جامع.
 * ساخت state کامل کلاس برای GET و join + ایزوله‌سازی وضعیت مطالعهٔ اعلان‌های عمومی برای هر عضو.
 */

export type ClassRole = "teacher" | "student";

export interface ClassroomRow {
  id: string;
  code: string;
  name: string;
  teacherName: string;
  teacherKey: string;
  book: string;
  createdAt: Date;
}

export interface LiveSummary {
  id: string;
  status: string;
  currentIndex: number;
  questionCount: number;
}

/** کلید معتبر (معلم/دانش‌آموز): ۸ تا ۶۴ نویسه پس از trim (بدون پیشوند داخلی read:) */
export function isValidKey(key: unknown): key is string {
  if (typeof key !== "string") return false;
  const trimmed = key.trim();
  return trimmed.length >= 8 && trimmed.length <= 64 && !trimmed.startsWith("read:");
}

export function cleanKey(key: string): string {
  return key.trim();
}

/** کلید نشانگر آخرین زمان مطالعهٔ اعلان‌های عمومی (`targetKey: "*"`) برای یک کاربر */
export function readMarkerKey(key: string): string {
  return `read:${key.trim()}`;
}

export function isValidCode(code: unknown): code is string {
  return typeof code === "string" && /^\d{6}$/.test(code.trim());
}

export async function getLatestQuizSummary(classroomId: string): Promise<LiveSummary | null> {
  const quiz = await db.liveQuiz.findFirst({
    where: { classroomId },
    orderBy: { startedAt: "desc" },
    select: { id: true, status: true, currentIndex: true, questionIds: true },
  });
  if (!quiz) return null;
  let questionCount = 0;
  try {
    const ids = JSON.parse(quiz.questionIds) as unknown;
    if (Array.isArray(ids)) questionCount = ids.length;
  } catch {
    questionCount = 0;
  }
  return { id: quiz.id, status: quiz.status, currentIndex: quiz.currentIndex, questionCount };
}

export const MAX_CLASS_MEMBERS = 200;
export const MAX_CLASS_ASSIGNMENTS = 100;

/**
 * state کامل کلاس برای نقش فعلی — قرارداد مشترک UI:
 * { classroom, role, members? (فقط معلم), assignments, notifications, unreadCount, problem? (فقط معلم), live }
 */
export async function buildClassState(classroom: ClassroomRow, role: ClassRole, key: string) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const markerKey = readMarkerKey(key);
  const canonicalBook = normalizeBookId(classroom.book);

  const [memberRows, assignmentRows, notificationRows, readMarker, live] = await Promise.all([
    db.classMember.findMany({
      where: { classroomId: classroom.id },
      orderBy: { joinedAt: "asc" },
      take: MAX_CLASS_MEMBERS,
    }),
    db.assignment.findMany({
      where: { classroomId: classroom.id },
      orderBy: { createdAt: "desc" },
      take: MAX_CLASS_ASSIGNMENTS,
      select: {
        id: true,
        title: true,
        kind: true,
        lesson: true,
        questionCount: true,
        dueAt: true,
        createdAt: true,
        dones: { select: { studentKey: true, score: true } },
      },
    }),
    db.notification.findMany({
      where: { classroomId: classroom.id, OR: [{ targetKey: key }, { targetKey: "*" }] },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, text: true, targetKey: true, createdAt: true, readAt: true },
    }),
    db.notification.findFirst({
      where: { classroomId: classroom.id, targetKey: markerKey },
      orderBy: { readAt: "desc" },
      select: { readAt: true },
    }),
    getLatestQuizSummary(classroom.id),
  ]);

  const broadcastReadAt = readMarker?.readAt ?? null;
  const unreadCount = await db.notification.count({
    where: {
      classroomId: classroom.id,
      readAt: null,
      OR: [
        { targetKey: key },
        { targetKey: "*", ...(broadcastReadAt ? { createdAt: { gt: broadcastReadAt } } : {}) },
      ],
    },
  });

  let members: TeacherMemberSummary[] | undefined;
  let problem: TeacherProblemSummary | undefined;
  if (role === "teacher") {
    const teacherData = await buildTeacherAnalytics({
      classroomId: classroom.id,
      book: canonicalBook,
      memberRows,
      assignmentRows,
      weekAgo,
    });
    members = teacherData.members;
    problem = teacherData.problem;
  }

  const assignments = assignmentRows.map((a) => {
    const myDone = a.dones.find((d) => d.studentKey === key);
    const scored = a.dones
      .map((d) => d.score)
      .filter((s): s is number => typeof s === "number" && Number.isFinite(s));
    const avgScore =
      scored.length > 0
        ? Math.round(scored.reduce((sum, s) => sum + s, 0) / scored.length)
        : null;
    return {
      id: a.id,
      title: a.title,
      kind: a.kind,
      lesson: a.lesson,
      questionCount: a.questionCount,
      dueAt: a.dueAt ? a.dueAt.toISOString() : null,
      createdAt: a.createdAt.toISOString(),
      doneCount: a.dones.length,
      done: Boolean(myDone),
      myScore: myDone?.score ?? null,
      avgScore,
    };
  });

  const notifications = notificationRows.map((n) => ({
    id: n.id,
    text: n.text,
    createdAt: n.createdAt.toISOString(),
    read: n.readAt !== null || (n.targetKey === "*" && broadcastReadAt !== null && n.createdAt <= broadcastReadAt),
  }));

  return {
    classroom: {
      code: classroom.code,
      name: classroom.name,
      teacherName: classroom.teacherName,
      book: canonicalBook,
      createdAt: classroom.createdAt.toISOString(),
    },
    role,
    ...(role === "teacher" ? { members } : {}),
    assignments,
    notifications,
    unreadCount,
    ...(role === "teacher" ? { problem } : {}),
    live,
  };
}
