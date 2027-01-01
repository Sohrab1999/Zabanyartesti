import { db } from "@/lib/db";
import {
  GUEST_ATTEMPT_IDS_KEY,
  parseGuestAttemptIds,
  recordGuestAttemptIdLocal,
} from "./guest-attempts-store";

export { GUEST_ATTEMPT_IDS_KEY, parseGuestAttemptIds, recordGuestAttemptIdLocal };

export const GUEST_NAME_BACKFILL_WINDOW_MS = 24 * 60 * 60 * 1000;

const COMMON_SHARED_GUEST_NAMES = new Set([
  "مهمان",
  "دانش‌آموز",
  "دانش آموز",
  "کاربر",
  "بی‌نام",
  "بی نام",
  "ناشناس",
  "علی",
  "سارا",
  "محمد",
  "رضا",
  "فاطمه",
  "زهرا",
  "مریم",
  "حسین",
  "مهدی",
  "امیر",
  "guest",
  "student",
  "user",
  "anonymous",
  "admin",
  "test",
  "ali",
  "sara",
  "mohammad",
  "reza",
]);

export function isSafeGuestBackfillName(raw: string | null | undefined): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim().replace(/\s+/g, " ");
  if (trimmed.length < 3 || trimmed.length > 40) return false;
  return !COMMON_SHARED_GUEST_NAMES.has(trimmed.toLowerCase());
}

function toTitleCaseWords(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * تولید فرم‌های استاندارد نام مهمان (`trimmed`, `collapsed`, `lower`, `UPPER`, `Title Case`)
 * برای تطبیق غیرحساس به حروف بزرگ/کوچک و فاصله‌های اضافه در SQLite.
 */
export function buildSafeGuestNameVariants(raw: string | null | undefined): string[] {
  if (!isSafeGuestBackfillName(raw)) return [];
  const trimmed = raw.trim();
  const collapsed = trimmed.replace(/\s+/g, " ");
  return [
    ...new Set([
      trimmed,
      collapsed,
      collapsed.toLowerCase(),
      collapsed.toUpperCase(),
      toTitleCaseWords(collapsed),
    ]),
  ];
}

export interface BackfillGuestAttemptsInput {
  userId: string;
  username?: string | null;
  guestName?: string | null;
  attemptIds?: string[];
  nowMs?: number;
}

/**
 * اتصال خودکار رکوردهای Attempt قبلی دستگاه (که در حالت مهمان با userId = null ثبت شده‌اند)
 * به userId کاربر هنگام ثبت‌نام یا همگام‌سازی پیشرفت.
 * برای جلوگیری از تصاحب آزمون‌های دانش‌آموزان همنام، تطبیق نام صرفاً روی نام‌های غیرعمومی
 * و محدود به تلاش‌های ۲۴ ساعت اخیر انجام می‌شود.
 */
export async function backfillGuestAttemptsForUser(
  input: BackfillGuestAttemptsInput,
): Promise<number> {
  const userId = input.userId?.trim();
  if (!userId) return 0;

  const validIds = parseGuestAttemptIds(input.attemptIds ?? []);
  const safeNames = Array.from(
    new Set([
      ...buildSafeGuestNameVariants(input.username),
      ...buildSafeGuestNameVariants(input.guestName),
    ]),
  );

  if (validIds.length === 0 && safeNames.length === 0) {
    return 0;
  }

  const recentCutoff = new Date((input.nowMs ?? Date.now()) - GUEST_NAME_BACKFILL_WINDOW_MS);
  const orClauses: Array<{
    id?: { in: string[] };
    name?: { in: string[] };
    createdAt?: { gte: Date };
  }> = [];

  if (validIds.length > 0) {
    orClauses.push({ id: { in: validIds } });
  }
  if (safeNames.length > 0) {
    orClauses.push({
      name: { in: safeNames },
      createdAt: { gte: recentCutoff },
    });
  }

  const result = await db.attempt.updateMany({
    where: {
      userId: null,
      OR: orClauses,
    },
    data: {
      userId,
    },
  });

  return result.count;
}

