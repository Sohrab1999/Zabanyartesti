import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildChallengeMemberScope } from "@/app/api/class/_lib/challenge-service";
import { resolveValidQuizLesson } from "@/components/book/games/quiz/quiz-helpers";
import { classifyOfflineQueueStatus } from "@/lib/offline-queue";
import {
  clearMemoryAudioCache,
  getMemoryAudioUrl,
  MEMORY_CACHE_MAX,
  setMemoryAudioUrl,
} from "@/lib/speak-cloud-cache";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function collectSrcFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const rel = path.relative(ROOT, full).replace(/\\/g, "/");
      if (rel === "src/data" || rel === "src/components/ui") continue;
      collectSrcFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

test("فاز ۱۱۷-۱: ایزوله‌سازی اعضای چالش کلاس در buildChallengeMemberScope و سرویس چالش", () => {
  const scope = buildChallengeMemberScope(
    ["  Ali   Rezaei ", "Sara  Mohammadi"],
    [
      { id: "u1", username: "ali rezaei" },
      { id: "u2", username: "outsider_student" },
    ],
  );
  assert.equal(scope.memberKeySet.size, 2);
  assert.equal(scope.keyByUserId.get("u1"), "ali rezaei");
  assert.equal(scope.keyByUserId.has("u2"), false);
  assert.equal(scope.canonicalByKey.get("sara mohammadi"), "Sara Mohammadi");

  const serviceSrc = readSrc("src/app/api/class/_lib/challenge-service.ts");
  assert.ok(serviceSrc.includes("db.classMember.findMany"));
  assert.ok(serviceSrc.includes("classroomId: string"));
  const routeSrc = readSrc("src/app/api/class/[code]/challenge/route.ts");
  assert.ok(routeSrc.includes("classroomId: classroom.id"));
});

test("فاز ۱۱۷-۲ و ۱۱۷-۳: ریست پولینگ کلاس، قفل نبودن loading چالش و حفظ dismissedFinishedId", () => {
  const pollSrc = readSrc("src/lib/class-poll.ts");
  assert.ok(pollSrc.includes("scopedCode"));
  assert.ok(pollSrc.includes("new AbortController()"));
  assert.ok(pollSrc.includes("activeCodeRef.current !== reqCode"));

  const studentSrc = readSrc("src/components/book/class/student-view.tsx");
  assert.ok(studentSrc.includes("playerState"));
  assert.ok(studentSrc.includes("playerState.code === currentCode"));

  const challengeSrc = readSrc("src/components/book/class/use-class-challenge.ts");
  assert.ok(challengeSrc.includes("finally"));
  assert.ok(challengeSrc.includes("setLoading(false)"));
  assert.ok(challengeSrc.includes("new AbortController()"));
  assert.ok(challengeSrc.includes("scopedCode !== currentCode"));

  const teacherDashSrc = readSrc("src/components/book/class/use-teacher-dashboard.ts");
  assert.ok(teacherDashSrc.includes("dismissedFinishedId"));
  assert.ok(teacherDashSrc.includes("dismissFinished"));
  const livePanelSrc = readSrc("src/components/book/class/teacher-live-quiz-panel.tsx");
  assert.ok(livePanelSrc.includes("dismissFinished"));
});

test("فاز ۱۱۸-۱: اعتبارسنجی درس کوییز و گاردهای AbortController/توالی", () => {
  const lessons = [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }];
  assert.equal(
    resolveValidQuizLesson({ bookId: "collocations", filter: undefined, value: "25" }, "vision1", undefined, lessons),
    "all",
  );
  assert.equal(
    resolveValidQuizLesson({ bookId: "vision1", filter: undefined, value: "25" }, "vision1", undefined, lessons),
    "all",
  );
  assert.equal(
    resolveValidQuizLesson({ bookId: "vision1", filter: undefined, value: "2" }, "vision1", undefined, lessons),
    "2",
  );

  const quizSrc = readSrc("src/components/book/games/quiz/use-quiz-session.ts");
  assert.ok(quizSrc.includes("roundSeqRef"));
  assert.ok(quizSrc.includes("roundAbortRef"));
  assert.ok(quizSrc.includes("aiAbortRef"));
  assert.ok(quizSrc.includes("resolveValidQuizLesson"));
  const actionsSrc = readSrc("src/components/book/games/quiz/quiz-actions.ts");
  assert.ok(actionsSrc.includes("signal?: AbortSignal"));
});

test("فاز ۱۱۸-۲ و ۱۱۸-۳: لغو آسنکرون دیکشنری/جست‌وجو، توالی صوت و سقف LRU کش ObjectURL", () => {
  const lookupSrc = readSrc("src/components/book/dictionary/use-universal-dict-lookup.ts");
  assert.ok(lookupSrc.includes("lookupAbortRef"));
  assert.ok(lookupSrc.includes("enrichAbortRef"));
  assert.ok(lookupSrc.includes("lookupSeqRef"));
  assert.ok(lookupSrc.includes("enrichSeqRef"));

  const searchSrc = readSrc("src/components/book/shell/use-global-search.ts");
  assert.ok(searchSrc.includes("new AbortController()"));
  assert.ok(searchSrc.includes("ac.abort()"));

  const speakSrc = readSrc("src/lib/speak.ts");
  assert.ok(speakSrc.includes("playSeq"));
  assert.ok(speakSrc.includes("currentAbort"));

  const origRevoke = URL.revokeObjectURL;
  const revoked: string[] = [];
  URL.revokeObjectURL = (u: string) => {
    revoked.push(u);
  };
  try {
    clearMemoryAudioCache();
    setMemoryAudioUrl("k1", "blob:first");
    setMemoryAudioUrl("k1", "blob:second");
    assert.ok(revoked.includes("blob:first"));
    for (let i = 0; i < MEMORY_CACHE_MAX + 3; i++) {
      if (i === 5) assert.equal(getMemoryAudioUrl("k1"), "blob:second");
      setMemoryAudioUrl(`extra:${i}`, `blob:extra-${i}`);
    }
    assert.equal(revoked.length >= 4, true);
    assert.equal(getMemoryAudioUrl("extra:0"), undefined);
  } finally {
    clearMemoryAudioCache();
    URL.revokeObjectURL = origRevoke;
  }
});

test("فاز ۱۱۹: آمار، کارت پیشرفت واکنشی، لینک عمیق مستقیم، قفل رأی و حفظ 429/408 در صف آفلاین", () => {
  assert.equal(classifyOfflineQueueStatus(200), "ok");
  assert.equal(classifyOfflineQueueStatus(204), "ok");
  assert.equal(classifyOfflineQueueStatus(429), "retry");
  assert.equal(classifyOfflineQueueStatus(408), "retry");
  assert.equal(classifyOfflineQueueStatus(503), "retry");
  assert.equal(classifyOfflineQueueStatus(400), "drop");
  assert.equal(classifyOfflineQueueStatus(404), "drop");

  const statsHookSrc = readSrc("src/hooks/use-stats-dashboard.ts");
  assert.ok(statsHookSrc.includes("scopedBookId"));
  assert.ok(statsHookSrc.includes("retry"));
  const homeSrc = readSrc("src/components/book/home-view.tsx");
  assert.ok(homeSrc.includes("if (!bookId) return;"));
  assert.ok(homeSrc.includes("scopedBookId"));

  const cardSrc = readSrc("src/components/book/progress-card-generator.tsx");
  assert.ok(cardSrc.includes("drawnKeyRef"));
  assert.ok(cardSrc.includes("useBook"));

  const navSrc = readSrc("src/lib/nav-store.ts");
  assert.ok(navSrc.includes("registerChapterHandler"));
  assert.ok(navSrc.includes("requestChapter"));
  const gateSrc = readSrc("src/components/book/deep-link-gate.tsx");
  assert.ok(gateSrc.includes("requestChapter(lesson, targetBook)"));
  const shellSrc = readSrc("src/components/book/shell/use-book-shell-state.ts");
  assert.ok(shellSrc.includes("registerChapterHandler"));

  const boardSrc = readSrc("src/components/book/suggestion-board.tsx");
  assert.ok(boardSrc.includes("votingIds"));
  assert.ok(boardSrc.includes("votingRef"));
});

test("فاز ۱۲۰: قفل مطلق سقف ۲۰۰ خط کد خام در کل فایل‌های غیر داده‌ای src/", () => {
  const files = collectSrcFiles(path.join(ROOT, "src"));
  const oversized = files
    .map((f) => ({ rel: path.relative(ROOT, f).replace(/\\/g, "/"), lines: fs.readFileSync(f, "utf8").split("\n").length }))
    .filter((x) => x.lines > 200);
  assert.deepEqual(oversized, []);
});
