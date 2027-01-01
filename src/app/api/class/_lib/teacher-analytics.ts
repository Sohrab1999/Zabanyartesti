/**
 * تحلیل و تجمیع آمار ۷ روز اخیر داشبورد معلم در «کلاس مجازی» (فاز ۳، ۴۵ و ۷۰ نقشهٔ راه جامع).
 */

import { db } from "@/lib/db";
import { normalizeBookId } from "../../_lib/book";

export interface RawMemberRow {
  studentKey: string;
  displayName: string;
  joinedAt: Date;
  lastActiveAt: Date;
}

export interface RawAssignmentRow {
  dones: Array<{ studentKey: string }>;
}

export interface TeacherMemberSummary {
  studentKey: string;
  displayName: string;
  joinedAt: string;
  lastActiveAt: string;
  attempts7d: number;
  avgScore7d: number | null;
  assignmentsDone: number;
}

export interface TeacherProblemSummary {
  liveWrong: Array<{ content: string; count: number }>;
  weekSummary: { attempts: number; avgPercent: number | null; activeMembers: number };
}

/** نرمال‌سازی کلید نام دانش‌آموز برای تطبیق بدون حساسیت به فاصله و حروف بزرگ/کوچک */
export function normalizeMemberNameKey(name: string | null | undefined): string {
  return (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

function toTitleCaseWords(value: string): string {
  return value.split(" ").filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export function buildMemberNameVariants(rawName: string): string[] {
  const trimmed = rawName.trim();
  if (!trimmed) return [];
  const collapsed = trimmed.replace(/\s+/g, " ");
  return [...new Set([rawName, trimmed, collapsed, collapsed.toLowerCase(), collapsed.toUpperCase(), toTitleCaseWords(collapsed)])];
}

/**
 * محاسبهٔ لیست اعضا همراه با آمار ۷ روز اخیر و خلاصهٔ وضعیت کلاس برای نقش معلم
 * با استفاده از `groupBy` در دیتابیس (شامل پوشش رکوردهای دارای `userId` حتی با `name: null`).
 */
export async function buildTeacherAnalytics(params: {
  classroomId: string;
  book: string;
  memberRows: RawMemberRow[];
  assignmentRows: RawAssignmentRow[];
  weekAgo: Date;
}): Promise<{ members: TeacherMemberSummary[]; problem: TeacherProblemSummary }> {
  const { classroomId, memberRows, assignmentRows, weekAgo } = params;
  const safeBook = normalizeBookId(params.book);
  const queryNameSet = new Set<string>();
  const memberKeySet = new Set<string>();
  for (const m of memberRows) {
    const norm = normalizeMemberNameKey(m.displayName);
    if (norm) memberKeySet.add(norm);
    for (const v of buildMemberNameVariants(m.displayName)) queryNameSet.add(v);
  }
  const names = [...queryNameSet];

  const matchedUsers =
    names.length > 0
      ? await db.user.findMany({ where: { username: { in: names } }, select: { id: true, username: true } })
      : [];
  const keyByUserId = new Map<string, string>();
  for (const u of matchedUsers) {
    const k = normalizeMemberNameKey(u.username);
    if (k && memberKeySet.has(k)) keyByUserId.set(u.id, k);
  }
  const userIds = [...keyByUserId.keys()];

  const [attemptGroups, userAttemptGroups, wrongAgg] = await Promise.all([
    names.length > 0
      ? db.attempt.groupBy({
          by: ["name"],
          where: { book: safeBook, name: { in: names }, createdAt: { gte: weekAgo } },
          _count: { _all: true },
          _sum: { total: true, correct: true },
        })
      : Promise.resolve([]),
    userIds.length > 0
      ? db.attempt.groupBy({
          by: ["userId"],
          where: {
            book: safeBook,
            userId: { in: userIds },
            OR: [{ name: null }, { name: { notIn: names } }],
            createdAt: { gte: weekAgo },
          },
          _count: { _all: true },
          _sum: { total: true, correct: true },
        })
      : Promise.resolve([]),
    db.liveAnswer.groupBy({
      by: ["content"],
      where: { correct: false, content: { not: "" }, quiz: { classroomId } },
      _count: true,
      orderBy: { _count: { content: "desc" } },
      take: 8,
    }),
  ]);

  const byName = new Map<string, { attempts: number; totalQuestions: number; totalCorrect: number }>();
  let totalAttempts = 0;
  let classTotalQuestions = 0;
  let classTotalCorrect = 0;

  const accumulate = (key: string, count: number, sumTotal: number, sumCorrect: number) => {
    if (!key || !memberKeySet.has(key)) return;
    const prev = byName.get(key);
    if (prev) {
      prev.attempts += count;
      prev.totalQuestions += sumTotal;
      prev.totalCorrect += sumCorrect;
    } else {
      byName.set(key, { attempts: count, totalQuestions: sumTotal, totalCorrect: sumCorrect });
    }
    totalAttempts += count;
    classTotalQuestions += sumTotal;
    classTotalCorrect += sumCorrect;
  };

  for (const row of attemptGroups) {
    accumulate(normalizeMemberNameKey(row.name), row._count._all, row._sum.total ?? 0, row._sum.correct ?? 0);
  }
  for (const row of userAttemptGroups) {
    if (row.userId) {
      accumulate(keyByUserId.get(row.userId) ?? "", row._count._all, row._sum.total ?? 0, row._sum.correct ?? 0);
    }
  }

  const doneByStudent = new Map<string, number>();
  for (const a of assignmentRows) {
    for (const d of a.dones) {
      doneByStudent.set(d.studentKey, (doneByStudent.get(d.studentKey) ?? 0) + 1);
    }
  }

  const members: TeacherMemberSummary[] = memberRows.map((m) => {
    const agg = byName.get(normalizeMemberNameKey(m.displayName));
    return {
      studentKey: m.studentKey,
      displayName: m.displayName.trim().replace(/\s+/g, " ") || m.displayName,
      joinedAt: m.joinedAt.toISOString(),
      lastActiveAt: m.lastActiveAt.toISOString(),
      attempts7d: agg?.attempts ?? 0,
      avgScore7d:
        agg && agg.totalQuestions > 0
          ? Math.round((agg.totalCorrect / agg.totalQuestions) * 100)
          : null,
      assignmentsDone: doneByStudent.get(m.studentKey) ?? 0,
    };
  });

  const problem: TeacherProblemSummary = {
    liveWrong: wrongAgg.map((w) => ({ content: w.content, count: w._count })),
    weekSummary: {
      attempts: totalAttempts,
      avgPercent:
        classTotalQuestions > 0
          ? Math.round((classTotalCorrect / classTotalQuestions) * 100)
          : null,
      activeMembers: byName.size,
    },
  };

  return { members, problem };
}
