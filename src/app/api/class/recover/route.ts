import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withApiGuard } from "../../_lib/with-guard";
import { verifyTeacherKey } from "../_lib/auth";

export const dynamic = "force-dynamic";

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/**
 * استخراج کد بازیابی ۸ کاراکتری معلم از روی `teacherKey` (حذف خط تیره و بزرگ‌نویسی ۸ نویسهٔ اول)
 */
export function deriveTeacherRecoveryPin(teacherKey: string): string {
  return teacherKey.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase();
}

/**
 * بررسی زمان‌ثابت (Timing-Safe) کلید کامل معلم یا پین بازیابی ۸ کاراکتری همراه با نام معلم
 */
export function verifyTeacherRecoveryCredentials(input: {
  providedTeacherName: string;
  expectedTeacherName: string;
  providedSecret: string;
  expectedTeacherKey: string;
}): boolean {
  const normProvidedName = input.providedTeacherName.trim().replace(/\s+/g, " ").toLowerCase();
  const normExpectedName = input.expectedTeacherName.trim().replace(/\s+/g, " ").toLowerCase();

  const nameMatch =
    normProvidedName.length >= 2 &&
    normExpectedName.length >= 2 &&
    timingSafeEqual(sha256Buffer(normProvidedName), sha256Buffer(normExpectedName));

  const trimmedSecret = input.providedSecret.trim();
  const fullKeyMatch =
    verifyTeacherKey(trimmedSecret, input.expectedTeacherKey) ||
    verifyTeacherKey(trimmedSecret.toLowerCase(), input.expectedTeacherKey.toLowerCase());

  const cleanPin = trimmedSecret.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const expectedPin = deriveTeacherRecoveryPin(input.expectedTeacherKey);
  const pinMatch =
    cleanPin.length === 8 &&
    expectedPin.length === 8 &&
    timingSafeEqual(sha256Buffer(cleanPin), sha256Buffer(expectedPin));

  return Boolean(nameMatch && (fullKeyMatch || pinMatch));
}

export const POST = withApiGuard(
  {
    key: "class:recover",
    limit: 5,
    windowMs: 60_000,
    burst: { limit: 3, windowMs: 10_000 },
    maxBodyBytes: 4_096,
    logRoute: "class-recover",
  },
  async (req: NextRequest) => {
    try {
      let body: {
        code?: unknown;
        teacherName?: unknown;
        recoveryPin?: unknown;
        teacherKey?: unknown;
      };
      try {
        body = (await req.json()) as typeof body;
      } catch {
        return NextResponse.json({ error: "دادهٔ ارسالی نامعتبر است" }, { status: 400 });
      }

      const code = typeof body.code === "string" ? body.code.trim() : "";
      const teacherName = typeof body.teacherName === "string" ? body.teacherName.trim() : "";
      const secret =
        typeof body.recoveryPin === "string" && body.recoveryPin.trim()
          ? body.recoveryPin.trim()
          : typeof body.teacherKey === "string"
            ? body.teacherKey.trim()
            : "";

      if (!/^\d{6}$/.test(code)) {
        return NextResponse.json(
          { error: "کد کلاس باید دقیقاً ۶ رقم باشد" },
          { status: 400 },
        );
      }
      if (teacherName.length < 2 || teacherName.length > 40) {
        return NextResponse.json(
          { error: "نام معلم باید بین ۲ تا ۴۰ نویسه باشد" },
          { status: 400 },
        );
      }
      if (secret.length < 8 || secret.length > 64) {
        return NextResponse.json(
          { error: "پین بازیابی (۸ نویسه) یا کلید معلم نامعتبر است" },
          { status: 400 },
        );
      }

      const classroom = await db.classroom.findUnique({
        where: { code },
        select: {
          code: true,
          name: true,
          teacherName: true,
          teacherKey: true,
          book: true,
        },
      });

      if (!classroom) {
        return NextResponse.json(
          { error: "کلاسی با این کد ۶ رقمی یافت نشد" },
          { status: 404 },
        );
      }

      const verified = verifyTeacherRecoveryCredentials({
        providedTeacherName: teacherName,
        expectedTeacherName: classroom.teacherName,
        providedSecret: secret,
        expectedTeacherKey: classroom.teacherKey,
      });

      if (!verified) {
        return NextResponse.json(
          { error: "اطلاعات بازیابی (نام معلم یا پین/کلید بازیابی) مطابقت ندارد" },
          { status: 403 },
        );
      }

      return NextResponse.json({
        ok: true,
        code: classroom.code,
        name: classroom.name,
        teacherName: classroom.teacherName,
        book: classroom.book,
        teacherKey: classroom.teacherKey,
        recoveryPin: deriveTeacherRecoveryPin(classroom.teacherKey),
      });
    } catch (e) {
      console.error("POST /api/class/recover error:", e);
      return NextResponse.json(
        { error: "خطا در بازیابی دسترسی کلاس" },
        { status: 500 },
      );
    }
  },
);
