import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeLiveStateHash, isLiveStateUnchanged } from "@/lib/live-quiz-hash";
import { cleanKey, isValidCode, isValidKey } from "../../_lib/state";
import { verifyTeacherKey } from "../../_lib/auth";
import {
  handleStartLiveQuiz,
  studentLivePayload,
  teacherLivePayload,
} from "../../_lib/live-service";
import {
  handlePatchLiveQuiz,
  handlePutLiveAnswer,
} from "../../_lib/live-mutations";
import { withApiGuard } from "../../../_lib/with-guard";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

function buildLiveGetResponse(
  payload: Record<string, unknown>,
  clientHash: string | null,
): NextResponse {
  const stateHash = computeLiveStateHash(payload);
  const headers = { ETag: `"${stateHash}"` };
  if (isLiveStateUnchanged(clientHash, stateHash)) {
    return NextResponse.json({ unchanged: true, stateHash }, { headers });
  }
  return NextResponse.json({ ...payload, stateHash }, { headers });
}

export const POST = withApiGuard<Ctx>(
  { key: "class:live:post", limit: 15, windowMs: 60_000, maxBodyBytes: 8_192, logRoute: "class-live-post" },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }
      let body: { teacherKey?: unknown; count?: unknown };
      try {
        body = (await req.json()) as typeof body;
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }
      return await handleStartLiveQuiz(code, body);
    } catch (e) {
      console.error("POST /api/class/[code]/live error:", e);
      return NextResponse.json({ error: "شروع آزمون زنده ممکن نشد" }, { status: 500 });
    }
  },
);

export const GET = withApiGuard<Ctx>(
  { key: "class:live:get", limit: 120, windowMs: 60_000, logRoute: "class-live-get" },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      const { searchParams } = new URL(req.url);
      const roleParam = searchParams.get("role");
      const role = roleParam === "teacher" ? "teacher" : roleParam === "student" ? "student" : null;
      if (!role) {
        return NextResponse.json({ error: "نقش باید teacher یا student باشد" }, { status: 400 });
      }
      const key = cleanKey(searchParams.get("key") ?? "");
      if (!isValidKey(key)) {
        return NextResponse.json({ error: "کلید نامعتبر است" }, { status: 400 });
      }
      const clientHash = searchParams.get("hash") || req.headers.get("if-none-match");

      const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }

      let memberDisplayName = "";
      if (role === "teacher") {
        if (!verifyTeacherKey(key, classroom.teacherKey)) {
          return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
        }
      } else {
        const member = await db.classMember.findUnique({
          where: { classroomId_studentKey: { classroomId: classroom.id, studentKey: key } },
          select: { id: true, displayName: true },
        });
        if (!member) {
          return NextResponse.json({ error: "اول عضو کلاس شو" }, { status: 404 });
        }
        memberDisplayName = member.displayName;
        db.classMember
          .update({ where: { id: member.id }, data: { lastActiveAt: new Date() } })
          .catch(() => undefined);
      }

      const quiz = await db.liveQuiz.findFirst({
        where: { classroomId: classroom.id, status: "active" },
        orderBy: { startedAt: "desc" },
      });

      if (!quiz) {
        const idlePayload =
          role === "teacher"
            ? { live: null, question: null, answeredCount: 0, leaderboard: [] }
            : { live: null, question: null, answered: null, me: { displayName: memberDisplayName } };
        return buildLiveGetResponse(idlePayload, clientHash);
      }

      const activePayload =
        role === "teacher"
          ? await teacherLivePayload(quiz, classroom.book)
          : await studentLivePayload(quiz, key, memberDisplayName, classroom.book);
      return buildLiveGetResponse(activePayload, clientHash);
    } catch (e) {
      console.error("GET /api/class/[code]/live error:", e);
      return NextResponse.json({ error: "دریافت وضعیت آزمون زنده ممکن نشد" }, { status: 500 });
    }
  },
);

export const PUT = withApiGuard<Ctx>(
  { key: "class:live:put", limit: 60, windowMs: 60_000, maxBodyBytes: 8_192, logRoute: "class-live-put" },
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
      return await handlePutLiveAnswer(code, rawBody);
    } catch (e) {
      console.error("PUT /api/class/[code]/live error:", e);
      return NextResponse.json({ error: "ثبت پاسخ ممکن نشد" }, { status: 500 });
    }
  },
);

export const PATCH = withApiGuard<Ctx>(
  { key: "class:live:patch", limit: 30, windowMs: 60_000, maxBodyBytes: 8_192, logRoute: "class-live-patch" },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }
      let body: { teacherKey?: unknown; action?: unknown };
      try {
        body = (await req.json()) as typeof body;
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }
      return await handlePatchLiveQuiz(code, body);
    } catch (e) {
      console.error("PATCH /api/class/[code]/live error:", e);
      return NextResponse.json({ error: "به‌روزرسانی آزمون زنده ممکن نشد" }, { status: 500 });
    }
  },
);
