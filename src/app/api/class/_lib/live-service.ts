/**
 * سرویس خواندن، شروع آزمون و ساخت نماهای «آزمون زندهٔ کلاسی» (فاز ۹، ۲۹ و ۵۰ نقشهٔ راه جامع).
 * پشتیبانی کامل از ۱۱ کتاب با Fallback به `loadStaticBookQuestions` برای سؤالات `seed-*`.
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadStaticBookQuestions } from "@/lib/questions-fallback";
import { shuffle } from "@/lib/utils";
import { isValidBookId, normalizeBookId } from "../../_lib/book";
import { cleanKey, isValidKey } from "./state";
import { verifyTeacherKey } from "./auth";

export interface LiveQuizRecord {
  id: string;
  classroomId: string;
  status: string;
  currentIndex: number;
  questionIds: string;
}

export interface ResolvedLiveQuestion {
  id: string;
  text: string;
  options: string;
  answer: number;
}

export function toIntOrNull(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

export function parseOptions(json: string): string[] {
  try {
    const arr = JSON.parse(json) as unknown;
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
}

export function parseQuestionIds(json: string): string[] {
  try {
    const arr = JSON.parse(json) as unknown;
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** واکشی یک سؤال آزمون زنده از دیتابیس یا استخر استاتیک `seed-<book>-<idx>` */
export async function resolveLiveQuestionById(
  qid: string | null,
  fallbackBook?: string,
): Promise<ResolvedLiveQuestion | null> {
  if (!qid) return null;
  if (qid.startsWith("seed-")) {
    const rawBook = /^seed-(.+)-\d+$/.exec(qid)?.[1] ?? fallbackBook ?? "";
    if (isValidBookId(rawBook)) {
      const found = (await loadStaticBookQuestions({ book: rawBook, ids: [qid] }))[0];
      if (found) return { id: found.id, text: found.text, options: found.options, answer: found.answer };
    }
  }
  const dbRow = await db.question.findUnique({
    where: { id: qid },
    select: { id: true, text: true, options: true, answer: true },
  });
  if (dbRow) return dbRow;
  if (fallbackBook && isValidBookId(fallbackBook)) {
    const found = (await loadStaticBookQuestions({ book: fallbackBook, ids: [qid] }))[0];
    if (found) return { id: found.id, text: found.text, options: found.options, answer: found.answer };
  }
  return null;
}

/** شروع آزمون زندهٔ جدید توسط معلم (POST Use Case — پشتیبانی از هر ۱۱ کتاب) */
export async function handleStartLiveQuiz(
  code: string,
  body: { teacherKey?: unknown; count?: unknown },
): Promise<NextResponse> {
  const teacherKey = cleanKey(typeof body.teacherKey === "string" ? body.teacherKey : "");
  if (!isValidKey(teacherKey)) return NextResponse.json({ error: "کلید معلم نامعتبر است" }, { status: 400 });
  const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
  if (!classroom) return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
  if (!verifyTeacherKey(teacherKey, classroom.teacherKey)) {
    return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
  }
  const count = toIntOrNull(body.count);
  if (count === null || count < 3 || count > 20) {
    return NextResponse.json({ error: "تعداد سؤال‌ها باید بین ۳ تا ۲۰ باشد" }, { status: 400 });
  }

  await db.liveQuiz.updateMany({
    where: { classroomId: classroom.id, status: "active" },
    data: { status: "finished", endedAt: new Date() },
  });

  const bookId = normalizeBookId(classroom.book);
  let pool: Array<{ id: string }> = await db.question.findMany({ where: { book: bookId }, select: { id: true } });
  if (pool.length === 0) {
    pool = (await loadStaticBookQuestions({ book: bookId })).map((q) => ({ id: q.id }));
  }
  if (pool.length === 0) {
    return NextResponse.json({ error: "بانک سؤال این کتاب خالی است — آزمون زنده ممکن نیست" }, { status: 400 });
  }

  const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
  const quiz = await db.liveQuiz.create({
    data: {
      classroomId: classroom.id,
      status: "active",
      questionIds: JSON.stringify(picked.map((p) => p.id)),
      currentIndex: 0,
    },
  });
  await db.notification.create({
    data: { classroomId: classroom.id, targetKey: "*", text: "🔴 آزمون زنده شروع شد!" },
  });
  return NextResponse.json({ quizId: quiz.id, questionCount: picked.length }, { status: 201 });
}

/** نمای زندهٔ معلم: وضعیت آزمون + سؤال جاری + شمار پاسخ‌دهندگان + لیدربورد ۵۰ نفر اول */
export async function teacherLivePayload(
  quiz: { id: string; status: string; currentIndex: number; questionIds: string },
  fallbackBook?: string,
) {
  const ids = parseQuestionIds(quiz.questionIds);
  const qid = ids[quiz.currentIndex] ?? null;

  const [totalsByStudent, correctByStudent, answeredCount, question] = await Promise.all([
    db.liveAnswer.groupBy({
      by: ["studentKey", "displayName"],
      where: { quizId: quiz.id },
      _count: { _all: true },
      _sum: { ms: true },
    }),
    db.liveAnswer.groupBy({
      by: ["studentKey"],
      where: { quizId: quiz.id, correct: true },
      _count: { _all: true },
    }),
    db.liveAnswer.count({ where: { quizId: quiz.id, index: quiz.currentIndex } }),
    resolveLiveQuestionById(qid, fallbackBook),
  ]);

  const correctMap = new Map(correctByStudent.map((c) => [c.studentKey, c._count._all]));
  const byStudent = new Map<string, { displayName: string; correct: number; answered: number; totalMs: number }>();
  for (const row of totalsByStudent) {
    const cleanName = row.displayName.trim().replace(/\s+/g, " ");
    const existing = byStudent.get(row.studentKey);
    if (!existing) {
      byStudent.set(row.studentKey, {
        displayName: cleanName || row.displayName,
        correct: correctMap.get(row.studentKey) ?? 0,
        answered: row._count._all,
        totalMs: row._sum.ms ?? 0,
      });
    } else {
      if (cleanName) existing.displayName = cleanName;
      existing.answered += row._count._all;
      existing.totalMs += row._sum.ms ?? 0;
    }
  }

  const leaderboard = [...byStudent.values()]
    .sort((x, y) => y.correct - x.correct || x.totalMs - y.totalMs || y.answered - y.answered)
    .slice(0, 50);

  return {
    live: { id: quiz.id, status: quiz.status, currentIndex: quiz.currentIndex, questionCount: ids.length },
    question: question ? { text: question.text, options: parseOptions(question.options), answer: question.answer } : null,
    answeredCount,
    leaderboard,
  };
}

/** نمای زندهٔ دانش‌آموز (ضدتقلب: بدون فیلد answer حتی در سؤالات seed-*) */
export async function studentLivePayload(
  quiz: LiveQuizRecord,
  studentKey: string,
  memberDisplayName: string,
  fallbackBook?: string,
) {
  const ids = parseQuestionIds(quiz.questionIds);
  const live = { id: quiz.id, status: quiz.status, currentIndex: quiz.currentIndex, questionCount: ids.length };
  const q = quiz.status === "active" ? await resolveLiveQuestionById(ids[quiz.currentIndex] ?? null, fallbackBook) : null;
  const question = q ? { text: q.text, options: parseOptions(q.options) } : null;
  const mine = await db.liveAnswer.findUnique({
    where: { quizId_studentKey_index: { quizId: quiz.id, studentKey, index: quiz.currentIndex } },
    select: { index: true, choice: true, correct: true },
  });
  return {
    live,
    question,
    answered: mine ? { index: mine.index, choice: mine.choice, correct: mine.correct } : null,
    me: { displayName: memberDisplayName },
  };
}
