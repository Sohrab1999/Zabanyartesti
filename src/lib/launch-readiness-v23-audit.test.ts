import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { applyNotebookOptionPick } from "../components/book/notebook/use-notebook";
import { DONE_KEY, submitSurveyResponse } from "../components/book/survey-gate";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import {
  getVotesSnapshot,
  putSuggestionVote,
  subscribeVotes,
  VOTES_KEY,
} from "./suggestion-votes-store";

test("Launch Readiness v23 (Phase 85): /api/attempts aggregates sumDuration, useStatsDashboard uses sumDuration + encodes bookId, and stats/pulse/leaderboards listen to visionone:attempt-saved", () => {
  const attemptsRouteSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/attempts/route.ts"),
    "utf8",
  );
  assert.ok(attemptsRouteSrc.includes("_sum: { total: true, correct: true, duration: true }"));
  assert.ok(attemptsRouteSrc.includes("const sumDuration = agg._sum.duration ?? 0;"));
  assert.ok(attemptsRouteSrc.includes("sumDuration,"));

  const statsDashSrc = fs.readFileSync(
    path.join(process.cwd(), "src/hooks/use-stats-dashboard.ts"),
    "utf8",
  );
  assert.ok(statsDashSrc.includes("if (!bookId) return;"));
  assert.ok(statsDashSrc.includes("encodeURIComponent(bookId)"));
  assert.ok(statsDashSrc.includes('addEventListener("visionone:attempt-saved"'));
  assert.ok(statsDashSrc.includes('addEventListener("visionone:game-data"'));
  assert.ok(statsDashSrc.includes('addEventListener("storage"'));
  assert.ok(statsDashSrc.includes("stats?.sumDuration"));

  const pulseSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/use-daily-pulse.ts"),
    "utf8",
  );
  assert.ok(pulseSrc.includes('addEventListener("visionone:attempt-saved"'));
  assert.ok(pulseSrc.includes('addEventListener("visionone:game-data"'));
  assert.ok(pulseSrc.includes('addEventListener("storage"'));

  const gameLbSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/game-leaderboard.tsx"),
    "utf8",
  );
  assert.ok(gameLbSrc.includes('addEventListener("visionone:attempt-saved"'));

  const rewardsLbSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/rewards/rewards-leaderboard.tsx"),
    "utf8",
  );
  assert.ok(rewardsLbSrc.includes('addEventListener("visionone:attempt-saved"'));
});

test("Launch Readiness v23 (Phase 86, 87 & 88): survey-gate and suggestion-votes-store enqueue offline on 5xx/network error, use-notebook scopes state to bookId and records activity on finish, and all src/ files obey <= 200 raw lines", async () => {
  const store = new Map<string, string>();
  const storageListeners = new Set<(e?: unknown) => void>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
  const prevNavigator = (globalThis as { navigator?: unknown }).navigator;
  const prevFetch = globalThis.fetch;

  const mockStorage = {
    get length() { return store.size; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    getItem(k: string) { return store.get(k) ?? null; },
    setItem(k: string, v: string) { store.set(k, String(v)); },
    removeItem(k: string) { store.delete(k); },
    clear() { store.clear(); },
  };

  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: mockStorage,
      addEventListener(ev: string, fn: (e?: unknown) => void) {
        if (ev === "storage") storageListeners.add(fn);
      },
      removeEventListener(ev: string, fn: (e?: unknown) => void) {
        if (ev === "storage") storageListeners.delete(fn);
      },
      dispatchEvent() { return true; },
    },
    configurable: true,
  });

  try {
    globalThis.fetch = (async () => new Response("Server Error", { status: 503 })) as typeof fetch;
    const surveyOk503 = await submitSurveyResponse(5, "  عالی بود  ");
    assert.equal(surveyOk503, true);
    assert.equal(store.get(DONE_KEY), "1");

    globalThis.fetch = (async () => {
      throw new Error("Offline");
    }) as typeof fetch;
    const voteCount = await putSuggestionVote({
      id: "sug-101",
      text: "افزودن حالت شب",
      votes: 4,
      createdAt: "2026-11-14T00:00:00.000Z",
    });
    assert.equal(voteCount, 5);
    assert.ok(getVotesSnapshot().includes("sug-101"));

    let notified = 0;
    const unsub = subscribeVotes(() => { notified += 1; });
    store.set(VOTES_KEY, JSON.stringify(["sug-101", "sug-202"]));
    storageListeners.forEach((fn) => fn({ key: VOTES_KEY }));
    unsub();
    assert.ok(notified >= 1);
    assert.deepEqual(getVotesSnapshot(), ["sug-101", "sug-202"]);

    const queued = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as Array<{
      url: string;
      method: string;
      body: Record<string, unknown>;
    }>;
    assert.ok(queued.some((q) => q.url === "/api/survey" && q.method === "POST" && q.body.score === 5));
    assert.ok(queued.some((q) => q.url === "/api/suggestions" && q.method === "PUT" && q.body.id === "sug-101"));

    const notebookSession = {
      qs: [
        { id: "q1", text: "Q1?", options: ["A", "B", "C", "D"], answer: 1, lesson: 1, category: "vocab", explanation: "" },
        { id: "q2", text: "Q2?", options: ["A", "B", "C", "D"], answer: 2, lesson: 1, category: "grammar", explanation: "" },
      ],
      picks: [1, null] as Array<number | null>,
    };
    const step = applyNotebookOptionPick(notebookSession, 1, 2);
    assert.ok(step);
    assert.equal(step.completed, true);
    assert.equal(step.correctCount, 2);

    const notebookSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/notebook/use-notebook.ts"),
      "utf8",
    );
    assert.ok(notebookSrc.includes("const isSameBook = scoped.bookId === bookId;"));
    assert.ok(notebookSrc.includes("recordStudySession()"));
    assert.ok(notebookSrc.includes("touchStreak()"));
    assert.ok(notebookSrc.includes("awardQuizActivity(correctCount, nextPicks.length)"));
  } finally {
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevStorage, configurable: true });
    Object.defineProperty(globalThis, "navigator", { value: prevNavigator, configurable: true });
  }

  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 88 to be checked [x]");
});
