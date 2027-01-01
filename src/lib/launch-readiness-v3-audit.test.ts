import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as createClassPost } from "@/app/api/class/route";
import {
  POST as recoverClassPost,
  deriveTeacherRecoveryPin,
  verifyTeacherRecoveryCredentials,
} from "@/app/api/class/recover/route";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as errorAnalysisPost } from "@/app/api/error-analysis/route";
import { POST as similarQuestionPost } from "@/app/api/similar-question/route";
import { POST as gameHintPost } from "@/app/api/game-hint/route";
import { POST as ttsPost } from "@/app/api/tts/route";
import { POST as asrPost } from "@/app/api/asr/route";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { getBookAvailableTabs, isTabSupportedForBook } from "@/components/book/shell/nav-config";
import { buildChapterDecadeBuckets } from "@/components/book/contents-filter-bar";
import { computeDailyMissionState } from "@/components/book/home/daily-mission-logic";
import { db } from "./db";

const emptyCtx = { params: Promise.resolve({}) };

function makeJsonReq(url: string, body: unknown, ip = "198.51.100.88"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("Launch Readiness V3 Final Audit — End-to-End Verification of Phases 1 to 8", () => {
  it("Step 8-1a: creates a virtual classroom and recovers teacher access via /api/class/recover using 8-char recoveryPin or full teacherKey", async () => {
    const createRes = await createClassPost(
      makeJsonReq("http://localhost:3000/api/class", {
        name: "کلاس زبان یازدهم - تست بازیابی",
        teacherName: "استاد محمدی",
        book: "grade-11",
      }),
      emptyCtx,
    );
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      code: string; teacherKey: string; recoveryPin: string; name: string;
    };
    assert.match(created.code, /^\d{6}$/);
    assert.equal(created.recoveryPin, deriveTeacherRecoveryPin(created.teacherKey));
    assert.equal(created.recoveryPin.length, 8);

    try {
      assert.equal(
        verifyTeacherRecoveryCredentials({
          providedTeacherName: "  استاد محمدی ",
          expectedTeacherName: "استاد محمدی",
          providedSecret: created.recoveryPin.toLowerCase(),
          expectedTeacherKey: created.teacherKey,
        }),
        true,
      );
      assert.equal(
        verifyTeacherRecoveryCredentials({
          providedTeacherName: "معلم دیگر",
          expectedTeacherName: "استاد محمدی",
          providedSecret: created.recoveryPin,
          expectedTeacherKey: created.teacherKey,
        }),
        false,
      );

      const recoverRes = await recoverClassPost(
        makeJsonReq("http://localhost:3000/api/class/recover", {
          code: created.code, teacherName: "استاد محمدی", recoveryPin: created.recoveryPin,
        }),
        emptyCtx,
      );
      assert.equal(recoverRes.status, 200);
      const recovered = (await recoverRes.json()) as {
        ok: boolean; code: string; teacherKey: string; recoveryPin: string; book: string;
      };
      assert.equal(recovered.ok, true);
      assert.equal(recovered.code, created.code);
      assert.equal(recovered.teacherKey, created.teacherKey);
      assert.equal(recovered.book, "grade-11");

      const wrongPinRes = await recoverClassPost(
        makeJsonReq("http://localhost:3000/api/class/recover", {
          code: created.code, teacherName: "استاد محمدی", recoveryPin: "00000000",
        }),
        emptyCtx,
      );
      assert.equal(wrongPinRes.status, 403);
    } finally {
      await db.classroom.delete({ where: { code: created.code } }).catch(() => undefined);
    }
  });

  it("Step 8-1b: /api/health reports SQLite WAL enabled, 11 seeded books, >=2,598 questions, and all checks passing", async () => {
    const res = await healthGet();
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      ok: boolean;
      status: string;
      sqliteWal: { enabled: boolean; journalMode: string; busyTimeout: number };
      catalog: { books: number; questions: number; dbQuestions: number };
      checks: Array<{ name: string; pass: boolean }>;
    };

    assert.equal(body.ok, true);
    assert.equal(body.status, "healthy");
    assert.equal(body.sqliteWal.enabled, true);
    assert.equal(body.sqliteWal.journalMode, "wal");
    assert.ok(body.sqliteWal.busyTimeout >= 5000);
    assert.equal(body.catalog.books, 11);
    assert.ok(body.catalog.questions >= 2598);
    assert.ok(body.checks.every((c) => c.pass));
  });

  it("Step 8-2: end-to-end verification of Phases 5, 6, 7, and 8 invariants across all 11 books", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const [eaRes, sqRes, ghRes, ttsRes, asrRes] = await Promise.all([
        errorAnalysisPost(
          makeJsonReq("http://localhost:3000/api/error-analysis", {
            bookId: "vision-one",
            questions: [{ text: "They ___ to school every day.", options: ["go", "goes", "went", "going"], answer: 0, chosen: 1, category: "grammar" }],
          }),
          emptyCtx,
        ),
        similarQuestionPost(
          makeJsonReq("http://localhost:3000/api/similar-question", {
            bookId: "grade-11", category: "vocabulary",
            text: "Regular exercise has a positive ___ on health.",
            options: ["effect", "affect", "defect", "object"], answer: 0,
          }),
          emptyCtx,
        ),
        gameHintPost(
          makeJsonReq("http://localhost:3000/api/game-hint", {
            game: "word-match",
            mistakes: [{ prompt: "endangered", answer: "در خطر انقراض", chosen: "فراوان" }],
          }),
          emptyCtx,
        ),
        ttsPost(makeJsonReq("http://localhost:3000/api/tts", { text: "Welcome to class." })),
        asrPost(makeJsonReq("http://localhost:3000/api/asr", { audioBase64: "UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=" })),
      ]);

      assert.equal(eaRes.status, 200);
      assert.equal(sqRes.status, 200);
      assert.equal(ghRes.status, 200);
      assert.equal(ttsRes.status, 200);
      assert.equal(asrRes.status, 200);
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }

    for (const meta of BOOKS) {
      assert.equal(getBookAvailableTabs(meta.id).length, 18);
      assert.equal(isTabSupportedForBook("grammar", meta.id), true);
      assert.equal(isTabSupportedForBook("verbs", meta.id), true);
    }

    const colloc = await loadBookData("collocations");
    assert.ok(colloc);
    assert.equal(buildChapterDecadeBuckets(colloc.chapters).length, 5);
    assert.ok(colloc.vocab.all.every((w) => Boolean(w.phonetic && w.example)));

    const mission = computeDailyMissionState({
      todayWordsCount: 5, srsDoneToday: 2, textReadToday: true, quizDoneToday: true,
    });
    assert.equal(mission.isAllDone, true);

    const phase8Files = [
      "src/app/api/class/route.ts",
      "src/app/api/class/recover/route.ts",
      "src/app/api/health/route.ts",
      "src/lib/launch-readiness-v3-audit.test.ts",
    ];
    for (const rel of phase8Files) {
      const lines = readFileSync(join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines, exceeding the 200-line ceiling`);
    }
  });
});
