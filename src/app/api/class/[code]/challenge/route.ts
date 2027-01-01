import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cleanKey, isValidCode, isValidKey } from "../../_lib/state";
import { verifyTeacherKey } from "../../_lib/auth";
import {
  buildChallengeLeaderboard,
  isValidCategory,
  isValidMinScore,
  normalizeChallengeCategory,
} from "../../_lib/challenge-service";
import { withApiGuard } from "../../../_lib/with-guard";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

/**
 * چالش بازی کلاس — G4-03 نقشه راه بازی‌ها.
 * GET  ?key=&role=teacher|student → چالش فعال (آخرین) + جدول رده‌بندی
 * PUT  ?key=&role=teacher  body { category, minScore } → غیرفعال‌سازی قبلی‌ها + ساخت چالش جدید
 */
export const GET = withApiGuard<Ctx>(
  {
    key: "class:challenge:get",
    limit: 90,
    windowMs: 60_000,
    logRoute: "class-challenge-get",
  },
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

      const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }

      if (role === "teacher") {
        if (!verifyTeacherKey(key, classroom.teacherKey)) {
          return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
        }
      } else {
        const member = await db.classMember.findUnique({
          where: { classroomId_studentKey: { classroomId: classroom.id, studentKey: key } },
          select: { id: true },
        });
        if (!member) {
          return NextResponse.json({ error: "اول عضو کلاس شو" }, { status: 404 });
        }
        await db.classMember
          .update({ where: { id: member.id }, data: { lastActiveAt: new Date() } })
          .catch(() => undefined);
      }

      const challenge = await db.classChallenge.findFirst({
        where: { classroomId: classroom.id, active: true },
        orderBy: { createdAt: "desc" },
        select: { category: true, minScore: true, createdAt: true },
      });
      if (!challenge) {
        return NextResponse.json({ challenge: null, rows: [] });
      }

      const normalizedCategory = normalizeChallengeCategory(challenge.category);
      const rows = await buildChallengeLeaderboard({
        classroomId: classroom.id,
        book: classroom.book,
        category: normalizedCategory,
        createdAt: challenge.createdAt,
        minScore: challenge.minScore,
      });

      return NextResponse.json({
        challenge: {
          category: normalizedCategory,
          minScore: challenge.minScore,
          createdAt: challenge.createdAt.toISOString(),
        },
        rows,
      });
    } catch (e) {
      console.error("GET /api/class/[code]/challenge error:", e);
      return NextResponse.json({ error: "دریافت چالش کلاس ممکن نشد" }, { status: 500 });
    }
  },
);

export const PUT = withApiGuard<Ctx>(
  {
    key: "class:challenge:put",
    limit: 20,
    windowMs: 60_000,
    maxBodyBytes: 8_192,
    logRoute: "class-challenge-put",
  },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      const { searchParams } = new URL(req.url);
      const key = cleanKey(searchParams.get("key") ?? "");
      if (!key) {
        return NextResponse.json({ error: "کلید معلم ارسال نشده است" }, { status: 401 });
      }
      if (!isValidKey(key)) {
        return NextResponse.json({ error: "کلید نامعتبر است" }, { status: 400 });
      }
      if (searchParams.get("role") !== "teacher") {
        return NextResponse.json({ error: "فقط معلم می‌تواند چالش تعیین کند" }, { status: 403 });
      }

      const classroom = await db.classroom.findUnique({ where: { code: code.trim() } });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }
      if (!verifyTeacherKey(key, classroom.teacherKey)) {
        return NextResponse.json({ error: "دسترسی معلم تأیید نشد" }, { status: 403 });
      }

      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است" }, { status: 400 });
      }
      const { category, minScore } = (body ?? {}) as {
        category?: unknown;
        minScore?: unknown;
      };
      if (!isValidCategory(category)) {
        return NextResponse.json({ error: "بازی چالش را از فهرست انتخاب کن" }, { status: 400 });
      }
      if (!isValidMinScore(minScore)) {
        return NextResponse.json(
          { error: "حداقل امتیاز باید عددی بین ۱ تا ۱۰۰۰۰ باشد" },
          { status: 400 },
        );
      }

      const normalizedCategory = normalizeChallengeCategory(category);
      await db.classChallenge.updateMany({
        where: { classroomId: classroom.id, active: true },
        data: { active: false },
      });
      const created = await db.classChallenge.create({
        data: {
          classroomId: classroom.id,
          category: normalizedCategory,
          minScore,
        },
        select: { category: true, minScore: true, createdAt: true },
      });

      return NextResponse.json(
        {
          challenge: {
            category: created.category,
            minScore: created.minScore,
            createdAt: created.createdAt.toISOString(),
          },
        },
        { status: 201 },
      );
    } catch (e) {
      console.error("PUT /api/class/[code]/challenge error:", e);
      return NextResponse.json({ error: "تعیین چالش ممکن نشد" }, { status: 500 });
    }
  },
);
