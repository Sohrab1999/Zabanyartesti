/**
 * Use Caseهای نوشتن و تغییر وضعیت «آزمون زندهٔ کلاسی» (فاز ۹ نقشهٔ راه جامع).
 * شامل اعتبارسنجی ورودی، ثبت پاسخ دانش‌آموز و پیشروی/پایان آزمون توسط معلم.
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cleanKey, isValidKey } from "./state";
import { verifyTeacherKey } from "./auth";
import {
  parseQuestionIds,
  resolveLiveQuestionById,
  teacherLivePayload,
  toIntOrNull,
} from "./live-service";

export interface LiveAnswerInput {
  studentKey: string;
  displayName: string;
  quizId: string;
  index: number;
  choice: number;
  ms: number;
}

/** اعتبارسنجی بدنهٔ ثبت پاسخ لحظه‌ای دانش‌آموز در آزمون زنده */
export function parseLiveAnswerBody(
  raw: unknown,
): { ok: true; data: LiveAnswerInput } | { ok: false; error: string } {
  const body = (raw ?? {}) as Record<string, unknown>;
  const studentKey = cleanKey(
    typeof body.studentKey === "string" ? body.studentKey : "",
  );
  if (!isValidKey(studentKey)) {
    return { ok: false, error: "کلید دانش‌آموز نامعتبر است" };
  }
  const displayName =
    typeof body.displayName === "string"
      ? body.displayName.trim().replace(/\s+/g, " ")
      : "";
  if (displayName.length < 2 || displayName.length > 30) {
    return { ok: false, error: "نام نمایشی باید بین ۲ تا ۳۰ نویسه باشد" };
  }
  const quizId =
    typeof body.quizId === "string" &&
    body.quizId.trim().length >= 1 &&
    body.quizId.trim().length <= 64
      ? body.quizId.trim()
      : null;
  if (!quizId) {
    return { ok: false, error: "شناسه آزمون نامعتبر است" };
  }
  const index = toIntOrNull(body.index);
  if (index === null || index < 0 || index > 1000) {
    return { ok: false, error: "شماره سؤال نامعتبر است" };
  }
  const rawChoice = toIntOrNull(body.choice);
  const choice = rawChoice === null ? -1 : Math.min(3, Math.max(0, rawChoice));
  const rawMs = toIntOrNull(body.ms);
  const ms = rawMs === null ? 0 : Math.min(60000, Math.max(0, rawMs));

  return {
    ok: true,
    data: { studentKey, displayName, quizId, index, choice, ms },
  };
}

/** ثبت پاسخ دانش‌آموز در آزمون زنده (PUT Use Case) */
export async function handlePutLiveAnswer(
  code: string,
  rawBody: unknown,
): Promise<NextResponse> {
  const parsed = parseLiveAnswerBody(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { studentKey, displayName, quizId, index, choice, ms } = parsed.data;

  const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
  if (!classroom) {
    return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
  }

  const quiz = await db.liveQuiz.findUnique({ where: { id: quizId } });
  if (!quiz || quiz.classroomId !== classroom.id) {
    return NextResponse.json({ error: "آزمون پیدا نشد" }, { status: 404 });
  }
  if (quiz.status !== "active") {
    return NextResponse.json({ error: "آزمون فعال نیست" }, { status: 400 });
  }
  if (index !== quiz.currentIndex) {
    return NextResponse.json({ error: "هنوز وقت این سؤال نیست" }, { status: 400 });
  }

  const member = await db.classMember.findUnique({
    where: { classroomId_studentKey: { classroomId: classroom.id, studentKey } },
    select: { id: true },
  });
  if (!member) {
    return NextResponse.json({ error: "اول عضو کلاس شو" }, { status: 403 });
  }

  const ids = parseQuestionIds(quiz.questionIds);
  const qid = ids[quiz.currentIndex] ?? null;
  const question = await resolveLiveQuestionById(qid, classroom.book);
  if (!question) {
    return NextResponse.json({ error: "سؤال این مرحله پیدا نشد" }, { status: 400 });
  }

  const existing = await db.liveAnswer.findUnique({
    where: { quizId_studentKey_index: { quizId: quiz.id, studentKey, index } },
    select: { correct: true },
  });
  if (existing) {
    const answeredCount = await db.liveAnswer.count({ where: { quizId: quiz.id, index } });
    return NextResponse.json({ correct: existing.correct, answeredCount });
  }

  const correct = choice === question.answer;
  await Promise.all([
    db.liveAnswer.create({
      data: {
        quizId: quiz.id,
        studentKey,
        displayName,
        index,
        correct,
        ms,
        choice,
        content: question.text,
      },
    }),
    db.classMember
      .update({
        where: { id: member.id },
        data: { displayName, lastActiveAt: new Date() },
      })
      .catch(() => undefined),
  ]);

  const answeredCount = await db.liveAnswer.count({ where: { quizId: quiz.id, index } });
  return NextResponse.json({ correct, answeredCount });
}

/** پیشروی سؤال یا پایان آزمون زنده توسط معلم (PATCH Use Case) */
export async function handlePatchLiveQuiz(
  code: string,
  body: { teacherKey?: unknown; action?: unknown },
): Promise<NextResponse> {
  const teacherKey = cleanKey(typeof body.teacherKey === "string" ? body.teacherKey : "");
  if (!isValidKey(teacherKey)) {
    return NextResponse.json({ error: "کلید معلم نامعتبر است" }, { status: 400 });
  }

  const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
  if (!classroom) {
    return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
  }
  if (!verifyTeacherKey(teacherKey, classroom.teacherKey)) {
    return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
  }

  const action = body.action === "next" || body.action === "finish" ? body.action : null;
  if (!action) {
    return NextResponse.json({ error: "عملکرد باید next یا finish باشد" }, { status: 400 });
  }

  const quiz = await db.liveQuiz.findFirst({
    where: { classroomId: classroom.id, status: "active" },
    orderBy: { startedAt: "desc" },
  });
  if (!quiz) {
    return NextResponse.json({ error: "آزمون فعالی وجود ندارد" }, { status: 400 });
  }

  const ids = parseQuestionIds(quiz.questionIds);
  const shouldFinish = action === "finish" || quiz.currentIndex + 1 >= ids.length;

  let updated;
  if (shouldFinish) {
    updated = await db.liveQuiz.update({
      where: { id: quiz.id },
      data: { status: "finished", endedAt: new Date() },
    });
    await db.notification.create({
      data: { classroomId: classroom.id, targetKey: "*", text: "🏁 آزمون زنده تمام شد" },
    });
  } else {
    updated = await db.liveQuiz.update({
      where: { id: quiz.id },
      data: { currentIndex: quiz.currentIndex + 1 },
    });
  }

  return NextResponse.json(await teacherLivePayload(updated, classroom.book));
}
