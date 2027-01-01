import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { GUEST_ATTEMPT_IDS_KEY, parseGuestAttemptIds } from "./guest-attempts-store";
import { enqueueOffline, flushOfflineQueue, OFFLINE_QUEUE_KEY } from "./offline-queue";
import {
  fetchSuggestionsList,
  getVotesSnapshot,
  postSuggestionItem,
  VOTES_KEY,
} from "./suggestion-votes-store";

test("Launch Readiness v24 (Phase 89 & 90): fetchSuggestionsList sends voterKey and hydrates myVotes, postSuggestionItem enqueues offline, SuggestionBoard removes offline blockers, and flushOfflineQueue records guest attempt IDs + dispatches sync events", async () => {
  const store = new Map<string, string>();
  const dispatchedEvents: string[] = [];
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
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent(ev: { type?: string }) {
        if (ev && typeof ev.type === "string") dispatchedEvents.push(ev.type);
        return true;
      },
    },
    configurable: true,
  });

  try {
    let fetchedUrl = "";
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      fetchedUrl = String(input);
      return new Response(
        JSON.stringify({
          ok: true,
          items: [{ id: "srv-sug-1", text: "افزودن تلفظ بریتانیایی", votes: 7, createdAt: "2026-11-14T00:00:00.000Z" }],
          myVotes: ["srv-sug-1", "srv-sug-2"],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const list = await fetchSuggestionsList();
    assert.equal(list?.length, 1);
    assert.ok(fetchedUrl.includes("/api/suggestions?voterKey="));
    assert.ok(getVotesSnapshot().includes("srv-sug-1"));
    assert.ok(getVotesSnapshot().includes("srv-sug-2"));

    globalThis.fetch = (async () => new Response("Gateway Timeout", { status: 504 })) as typeof fetch;
    const postRes = await postSuggestionItem("  پیشنهاد آفلاین جدید  ");
    assert.equal(postRes.ok, true);
    assert.equal(postRes.queued, true);
    assert.equal(postRes.item?.text, "پیشنهاد آفلاین جدید");
    assert.ok(postRes.item?.id && getVotesSnapshot().includes(postRes.item.id));

    const queuedBeforeFlush = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as Array<{
      url: string;
      method: string;
      body: Record<string, unknown>;
    }>;
    assert.ok(
      queuedBeforeFlush.some(
        (q) => q.url === "/api/suggestions" && q.method === "POST" && q.body.text === "پیشنهاد آفلاین جدید",
      ),
    );

    enqueueOffline({
      url: "/api/attempts",
      method: "POST",
      body: { book: "vision-one", category: "memory", total: 10, correct: 9, duration: 45 },
    });

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "/api/attempts") {
        return new Response(JSON.stringify({ ok: true, id: "att_flushed_9001" }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    const flushResult = await flushOfflineQueue();
    assert.ok(flushResult.sent >= 2);
    const guestIds = parseGuestAttemptIds(store.get(GUEST_ATTEMPT_IDS_KEY));
    assert.ok(guestIds.includes("att_flushed_9001"));
    assert.ok(dispatchedEvents.includes("visionone:attempt-saved"));
    assert.ok(dispatchedEvents.includes("visionone:game-data"));
    assert.ok(store.has(VOTES_KEY));
  } finally {
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevStorage, configurable: true });
    Object.defineProperty(globalThis, "navigator", { value: prevNavigator, configurable: true });
  }

  const boardSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/suggestion-board.tsx"),
    "utf8",
  );
  assert.equal(boardSrc.includes("navigator.onLine === false"), false);
  assert.ok(boardSrc.includes("res.queued"));
});

test("Launch Readiness v24 (Phase 91 & 92): useQuizSession scopes quiz state to bookId, CompareView listens to sync events, and all src/ files obey <= 200 raw lines", () => {
  const quizSessionSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/quiz/use-quiz-session.ts"),
    "utf8",
  );
  assert.ok(quizSessionSrc.includes("const isSameBook = phaseState.bookId === bookId;"));
  assert.ok(quizSessionSrc.includes('const phase: Phase = isSameBook ? phaseState.phase : "setup";'));
  assert.ok(quizSessionSrc.includes("const questions = isSameBook ? rawQuestions : []"));
  assert.ok(quizSessionSrc.includes("encodeURIComponent(String(bookId ?? \"\"))"));

  const quizActionsSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/quiz/quiz-actions.ts"),
    "utf8",
  );
  assert.ok(quizActionsSrc.includes("encodeURIComponent(String(bookId ?? \"\"))"));

  const compareViewSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/compare-view.tsx"),
    "utf8",
  );
  assert.ok(compareViewSrc.includes('addEventListener("visionone:attempt-saved"'));
  assert.ok(compareViewSrc.includes('addEventListener("visionone:game-data"'));
  assert.ok(compareViewSrc.includes('addEventListener("storage"'));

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
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 92 to be checked [x]");
});
