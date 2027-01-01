import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cleanKey, isValidCode, isValidKey, readMarkerKey } from "../../_lib/state";
import { verifyTeacherKey } from "../../_lib/auth";
import { withApiGuard } from "../../../_lib/with-guard";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

/**
 * اعلان‌های داخل اپ کلاس — فاز ۹، ۳۰ و ۵۵ نقشه راه جامع (بدون پیامک/ایمیل).
 * POST: معلم اعلان می‌فرستد (targetKey خالی = همهٔ اعضا؛ targetKey اختصاصی = بررسی عضویت).
 * PUT: علامت‌گذاری همهٔ اعلان‌های خوانده‌نشدهٔ یک عضو یا معلم به‌عنوان خوانده‌شده
 *      بدون تغییر وضعیت اعلان‌های عمومی (`targetKey: "*"`) برای سایر دانش‌آموزان + به‌روزرسانی lastActiveAt.
 */
export const POST = withApiGuard<Ctx>(
  {
    key: "class:notifications:post",
    limit: 20,
    windowMs: 60_000,
    maxBodyBytes: 8_192,
    logRoute: "class-notifications-post",
  },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      let body: { teacherKey?: unknown; text?: unknown; targetKey?: unknown };
      try {
        body = (await req.json()) as typeof body;
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }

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

      const text = typeof body.text === "string" ? body.text.trim().replace(/\s+/g, " ") : "";
      if (text.length < 2 || text.length > 300) {
        return NextResponse.json(
          { error: "متن اعلان باید بین ۲ تا ۳۰۰ نویسه باشد" },
          { status: 400 },
        );
      }

      let targetKey = "*";
      if (typeof body.targetKey === "string" && body.targetKey.trim() !== "" && body.targetKey.trim() !== "*") {
        const t = cleanKey(body.targetKey);
        if (!isValidKey(t)) {
          return NextResponse.json({ error: "کلید گیرنده نامعتبر است" }, { status: 400 });
        }
        const recipient = await db.classMember.findUnique({
          where: { classroomId_studentKey: { classroomId: classroom.id, studentKey: t } },
          select: { id: true },
        });
        if (!recipient) {
          return NextResponse.json({ error: "گیرنده در این کلاس عضو نیست" }, { status: 404 });
        }
        targetKey = t;
      }

      const notification = await db.notification.create({
        data: { classroomId: classroom.id, targetKey, text },
      });

      return NextResponse.json(
        {
          notification: {
            id: notification.id,
            text: notification.text,
            targetKey: notification.targetKey,
            createdAt: notification.createdAt.toISOString(),
          },
        },
        { status: 201 },
      );
    } catch (e) {
      console.error("POST /api/class/[code]/notifications error:", e);
      return NextResponse.json({ error: "ارسال اعلان ممکن نشد" }, { status: 500 });
    }
  },
);

export const PUT = withApiGuard<Ctx>(
  {
    key: "class:notifications:put",
    limit: 30,
    windowMs: 60_000,
    maxBodyBytes: 8_192,
    logRoute: "class-notifications-put",
  },
  async (req: NextRequest, ctx: Ctx) => {
    try {
      const { code } = await ctx.params;
      if (!isValidCode(code)) {
        return NextResponse.json({ error: "کد کلاس باید ۶ رقم باشد" }, { status: 400 });
      }

      let body: { key?: unknown };
      try {
        body = (await req.json()) as typeof body;
      } catch {
        return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
      }

      const key = cleanKey(typeof body.key === "string" ? body.key : "");
      if (!isValidKey(key)) {
        return NextResponse.json({ error: "کلید نامعتبر است" }, { status: 400 });
      }

      const classroom = await db.classroom.findUnique({
        where: { code: code.trim() },
        select: { id: true, teacherKey: true },
      });
      if (!classroom) {
        return NextResponse.json({ error: "کلاسی با این کد پیدا نشد" }, { status: 404 });
      }

      const isTeacher = verifyTeacherKey(key, classroom.teacherKey);
      if (!isTeacher) {
        const member = await db.classMember.findUnique({
          where: { classroomId_studentKey: { classroomId: classroom.id, studentKey: key } },
          select: { id: true },
        });
        if (!member) {
          return NextResponse.json({ error: "اول عضو کلاس شو" }, { status: 403 });
        }
        await db.classMember
          .update({ where: { id: member.id }, data: { lastActiveAt: new Date() } })
          .catch(() => undefined);
      }

      const markerKey = readMarkerKey(key);
      const prevMarker = await db.notification.findFirst({
        where: { classroomId: classroom.id, targetKey: markerKey },
        orderBy: { readAt: "desc" },
        select: { id: true, readAt: true },
      });
      const prevReadAt = prevMarker?.readAt ?? null;

      const now = new Date();
      const [unreadBroadcast, directResult] = await Promise.all([
        db.notification.count({
          where: {
            classroomId: classroom.id,
            targetKey: "*",
            readAt: null,
            ...(prevReadAt ? { createdAt: { gt: prevReadAt } } : {}),
          },
        }),
        db.notification.updateMany({
          where: { classroomId: classroom.id, targetKey: key, readAt: null },
          data: { readAt: now },
        }),
      ]);

      if (prevMarker) {
        await db.notification.updateMany({
          where: { classroomId: classroom.id, targetKey: markerKey },
          data: { readAt: now },
        });
      } else {
        await db.notification.create({
          data: { classroomId: classroom.id, targetKey: markerKey, text: "read-marker", readAt: now },
        });
      }

      return NextResponse.json({ ok: true, marked: directResult.count + unreadBroadcast });
    } catch (e) {
      console.error("PUT /api/class/[code]/notifications error:", e);
      return NextResponse.json({ error: "علامت‌گذاری اعلان‌ها ممکن نشد" }, { status: 500 });
    }
  },
);
