import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { NextRequest } from "next/server";
import { db, ensureSqliteWalMode, SQLITE_PRAGMAS } from "./db";
import {
  checkRate,
  getRateLimitStoreSize,
  rateLimitClientKeyOf,
  resetRateLimitStoreForTests,
} from "../app/api/_lib/rate-limit";
import {
  backfillGuestAttemptsForUser,
  GUEST_ATTEMPT_IDS_KEY,
  parseGuestAttemptIds,
} from "./guest-attempts-backfill";
import { isUnionArrayKey, mergeProgressValue } from "./account-sync-merge";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { resolveBookConversations } from "./conversation-synthesizer";
import { buildTutorSystemPrompt } from "../app/api/_lib/book";
import { resolveGrammarTopics } from "../components/book/ai/use-teacher-panel";

function mockNatSchoolRequest(
  schoolIp: string,
  opts?: { studentKey?: string; cookie?: string; queryStudentKey?: string },
): NextRequest {
  const headers = new Map<string, string>([["x-forwarded-for", schoolIp]]);
  if (opts?.studentKey) headers.set("x-student-key", opts.studentKey);
  if (opts?.cookie) headers.set("cookie", opts.cookie);
  const searchParams = new URLSearchParams();
  if (opts?.queryStudentKey) searchParams.set("studentKey", opts.queryStudentKey);
  return {
    headers: { get: (k: string) => headers.get(k.toLowerCase()) ?? null },
    nextUrl: { searchParams },
  } as unknown as NextRequest;
}

test("Step 4-1a: SQLite WAL journal_mode and busy_timeout = 5000 are active on db", async () => {
  assert.equal(SQLITE_PRAGMAS.journalMode, "PRAGMA journal_mode = WAL;");
  assert.equal(SQLITE_PRAGMAS.busyTimeout, "PRAGMA busy_timeout = 5000;");
  const status = await ensureSqliteWalMode(db);
  assert.ok(status.journalMode === "wal" || status.journalMode === "memory");
  assert.equal(status.busyTimeout, 5000);
});

test("Step 4-1b: Classroom NAT Rate-Limit isolates 30 students sharing one school IP", () => {
  resetRateLimitStoreForTests();
  const schoolIp = "185.140.10.25";
  const t0 = 2_000_000;

  for (let s = 1; s <= 30; s++) {
    const req = mockNatSchoolRequest(schoolIp, { studentKey: `student-token-${s}` });
    assert.equal(rateLimitClientKeyOf(req), `${schoolIp}#student-token-${s}`);
    for (let hit = 0; hit < 5; hit++) {
      assert.equal(checkRate(req, "live:answer", 5, 60_000, t0 + hit).ok, true);
    }
    assert.equal(checkRate(req, "live:answer", 5, 60_000, t0 + 6).ok, false);
  }

  const student31 = mockNatSchoolRequest(schoolIp, { queryStudentKey: "student-token-31" });
  assert.equal(checkRate(student31, "live:answer", 5, 60_000, t0 + 7).ok, true);

  const cookieStudent = mockNatSchoolRequest(schoolIp, {
    cookie: "next-auth.session-token=sess_abc123456; Path=/",
  });
  assert.equal(rateLimitClientKeyOf(cookieStudent), `${schoolIp}#sess_abc123456`);
  assert.equal(checkRate(cookieStudent, "live:answer", 5, 60_000, t0 + 8).ok, true);
  assert.equal(getRateLimitStoreSize(), 32);
});

test("Step 4-2a: Guest Attempt history is automatically attached to userId upon login/register/sync", async () => {
  const stamp = Date.now().toString(36);
  const username = `audit_${stamp}`.slice(0, 18);
  const guestName = `مهمان_${stamp}`;

  const user = await db.user.create({
    data: { username, pinHash: "audit-hash", grade: "دهم" },
  });
  const guestAttemptById = await db.attempt.create({
    data: { book: "10", category: "vocab", lesson: 1, total: 10, correct: 9, duration: 42, name: "بی‌نام", userId: null },
  });
  const guestAttemptByName = await db.attempt.create({
    data: { book: "collocations", category: "match", lesson: 2, total: 8, correct: 8, duration: 30, name: guestName, userId: null },
  });
  const unrelatedGuestAttempt = await db.attempt.create({
    data: { book: "12", category: "grammar", lesson: 1, total: 5, correct: 4, duration: 20, name: `other_${stamp}`, userId: null },
  });

  try {
    assert.equal(isUnionArrayKey(GUEST_ATTEMPT_IDS_KEY), true);
    const mergedIdsJson = mergeProgressValue(
      GUEST_ATTEMPT_IDS_KEY,
      JSON.stringify([guestAttemptById.id]),
      JSON.stringify([guestAttemptById.id, "extra_id_12345"]),
    );
    assert.ok(parseGuestAttemptIds(mergedIdsJson).includes(guestAttemptById.id));

    const updatedCount = await backfillGuestAttemptsForUser({
      userId: user.id,
      username,
      guestName,
      attemptIds: [guestAttemptById.id],
    });
    assert.equal(updatedCount, 2);

    const refreshedById = await db.attempt.findUnique({ where: { id: guestAttemptById.id } });
    const refreshedByName = await db.attempt.findUnique({ where: { id: guestAttemptByName.id } });
    const refreshedUnrelated = await db.attempt.findUnique({ where: { id: unrelatedGuestAttempt.id } });

    assert.equal(refreshedById?.userId, user.id);
    assert.equal(refreshedByName?.userId, user.id);
    assert.equal(refreshedUnrelated?.userId, null);
  } finally {
    await db.attempt.deleteMany({
      where: { id: { in: [guestAttemptById.id, guestAttemptByName.id, unrelatedGuestAttempt.id] } },
    });
    await db.user.delete({ where: { id: user.id } });
  }
});

test("Step 4-2b: Cross-phase parity (All 11 books, UI/AI resilience, <=200 line budget, and roadmap completion)", async () => {
  assert.equal(BOOKS.length, 11);
  for (const meta of BOOKS) {
    const book = await loadBookData(meta.id);
    assert.ok(book, `BookData for ${meta.id} must load`);
    assert.ok(Object.keys(book.vocab).length > 0);
    assert.ok(resolveBookConversations(book.conversations, book.readings).conversations.length > 0);
    assert.ok(resolveGrammarTopics(meta.id, book.grammar.lessons).length > 0);
    assert.ok(buildTutorSystemPrompt({ id: meta.id, title: meta.title, grade: meta.gradeLabel }).length > 80);
  }

  const roadmapMd = fs.readFileSync(
    path.resolve(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const phase1To4Section =
    roadmapMd.split("### فازهای جدید پیشِ رو")[0]?.split("### فاز ۵:")[0] ?? roadmapMd;
  assert.equal(/^\s*-\s*\[ \]/m.test(phase1To4Section), false);
  assert.ok((phase1To4Section.match(/^\s*-\s*\[x\]/gm) ?? []).length >= 6);

  const phase4Files = [
    "src/lib/db.ts",
    "src/app/api/_lib/rate-limit.ts",
    "src/lib/guest-attempts-store.ts",
    "src/lib/guest-attempts-backfill.ts",
    "src/lib/account-sync-merge.ts",
    "src/app/api/progress/route.ts",
    "src/app/api/auth/register/route.ts",
    "src/components/book/games/shared.ts",
    "src/components/book/games/quiz/quiz-actions.ts",
    "src/lib/launch-readiness-v2-audit.test.ts",
  ];
  for (const rel of phase4Files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (ceiling is 200)`);
  }
});
