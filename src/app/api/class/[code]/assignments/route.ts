import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isValidCode } from "../../_lib/state";
import { verifyTeacherKey } from "../../_lib/auth";
import {
  parseCompleteAssignmentBody,
  parseCreateAssignmentBody,
} from "../../_lib/assignments-service";
import { withApiGuard } from "../../../_lib/with-guard";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

/**
 * تکلیف‌های کلاس — فاز ۹ نقشه راه جامع.
 * POST: معلم تکلیف می‌سازد (مرور واژگان یا آزمون N سؤالی) + اعلان خودکار برای همه.
 * PUT: دانش‌آموز تکلیف را انجام‌شده علامت می‌زند (نمره فقط بار اول ثبت می‌شود).
 */
export const POST = withApiGuard<Ctx>(
  {
    key: "class:assignments:post",
    limit: 20,
    windowMs: 60_000,
    maxBodyBytes: 8_192,
    logRoute: "class-assignments-post",
  },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      let rawBody: unknown;
      try {
        rawBody = await req.json();
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }

      const parsed = parseCreateAssignmentBody(rawBody);
      if (!parsed.ok) {
        return NextResponse.json({ error: parsed.error }, { status: 400 });
      }
      const { teacherKey, title, kind, lesson, questionCount, dueAt } = parsed.data;

      const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }
      if (!verifyTeacherKey(teacherKey, classroom.teacherKey)) {
        return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
      }

      const assignment = await db.assignment.create({
        data: {
          classroomId: classroom.id,
          title,
          kind,
          lesson,
          questionCount,
          dueAt,
        },
      });

      await db.notification.create({
        data: { classroomId: classroom.id, targetKey: "*", text: `📋 تکلیف جدید: ${title}` },
      });

      return NextResponse.json(
        {
          assignment: {
            id: assignment.id,
            title: assignment.title,
            kind: assignment.kind,
            lesson: assignment.lesson,
            questionCount: assignment.questionCount,
            dueAt: assignment.dueAt ? assignment.dueAt.toISOString() : null,
            createdAt: assignment.createdAt.toISOString(),
          },
        },
        { status: 201 },
      );
    } catch (e) {
      console.error("POST /api/class/[code]/assignments error:", e);
      return NextResponse.json({ error: "ساخت تکلیف ممکن نشد" }, { status: 500 });
    }
  },
);

export const PUT = withApiGuard<Ctx>(
  {
    key: "class:assignments:put",
    limit: 30,
    windowMs: 60_000,
    maxBodyBytes: 8_192,
    logRoute: "class-assignments-put",
  },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      let rawBody: unknown;
      try {
        rawBody = await req.json();
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }

      const parsed = parseCompleteAssignmentBody(rawBody);
      if (!parsed.ok) {
        return NextResponse.json({ error: parsed.error }, { status: 400 });
      }
      const { studentKey, assignmentId, score } = parsed.data;

      const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }

      const assignment = await db.assignment.findUnique({ where: { id: assignmentId } });
      if (!assignment || assignment.classroomId !== classroom.id) {
        return NextResponse.json({ error: "تکلیف پیدا نشد" }, { status: 404 });
      }

      const member = await db.classMember.findUnique({
        where: { classroomId_studentKey: { classroomId: classroom.id, studentKey } },
        select: { id: true },
      });
      if (!member) {
        return NextResponse.json({ error: "اول عضو کلاس شو" }, { status: 403 });
      }

      const existingDone = await db.assignmentDone.findUnique({
        where: { assignmentId_studentKey: { assignmentId: assignment.id, studentKey } },
        select: { score: true },
      });
      const nextScore =
        existingDone === null
          ? score
          : score !== null && (existingDone.score === null || score > existingDone.score)
            ? score
            : existingDone.score;

      await Promise.all([
        db.assignmentDone.upsert({
          where: { assignmentId_studentKey: { assignmentId: assignment.id, studentKey } },
          update: nextScore !== existingDone?.score ? { score: nextScore } : {},
          create: { assignmentId: assignment.id, studentKey, score: nextScore },
        }),
        db.classMember.update({
          where: { classroomId_studentKey: { classroomId: classroom.id, studentKey } },
          data: { lastActiveAt: new Date() },
        }),
      ]);

      const doneCount = await db.assignmentDone.count({
        where: { assignmentId: assignment.id },
      });

      return NextResponse.json({ ok: true, doneCount, score: nextScore });
    } catch (e) {
      console.error("PUT /api/class/[code]/assignments error:", e);
      return NextResponse.json({ error: "ثبت انجام تکلیف ممکن نشد" }, { status: 500 });
    }
  },
);
