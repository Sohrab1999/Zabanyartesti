import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { safeReadJson } from "./safe-json";
import { calcDuelWinRate } from "@/components/book/games/duel/engine";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import {
  fetchSuggestionsList,
  getVotesSnapshot,
  postSuggestionItem,
  putSuggestionVote,
  rememberVote,
  VOTES_KEY,
} from "./suggestion-votes-store";
import { checkSocketRate } from "../../mini-services/duel-service/duel-rate-limit";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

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

test("فاز ۱۲۵: سلامت ماژول‌های دوئل، Rate Limit، تایمر rejoin و گارد کلاینت دوئل", () => {
  const handlersSrc = read("mini-services/duel-service/duel-room-handlers.ts");
  const loopSrc = read("mini-services/duel-service/duel-game-loop.ts");
  assert.equal(loopSrc.includes("[duel][DBG]"), false);
  assert.ok(handlersSrc.includes('socket.emit("question", { ...room.current, serverNow: now() })'));
  assert.ok(handlersSrc.includes('room.state !== "lobby"'));
  assert.ok(handlersSrc.includes("engine.detachSocket(socket.id)"));
  assert.ok(handlersSrc.includes("io.sockets.sockets.get(p.socketId)?.disconnect(true)"));

  const key = `test-rl-${Date.now()}`;
  assert.equal(checkSocketRate(key, 2, 10_000), true);
  assert.equal(checkSocketRate(key, 2, 10_000), true);
  assert.equal(checkSocketRate(key, 2, 10_000), false);

  assert.equal(calcDuelWinRate(2, 2), null);
  assert.equal(calcDuelWinRate(3, 4), 0.75);
  assert.equal(calcDuelWinRate(9, 4), 1);

  const duelHookSrc = read("src/components/book/games/duel/use-duel-socket.ts");
  const listenersSrc = read("src/components/book/games/duel/socket-listeners.ts");
  assert.ok(duelHookSrc.includes("busyTimerRef"));
  assert.ok(duelHookSrc.includes("copyTimerRef"));
  assert.ok(duelHookSrc.includes("if (!connected)"));
  assert.ok(listenersSrc.includes("ctx.setBusy(false)"));
});

test("فاز ۱۲۶: پارس ایمن safeReadJson، پاکسازی unmount، قفل واژهٔ تصویر حافظه و AbortController", async () => {
  assert.equal(await safeReadJson(new Response("<html>bad</html>", { status: 200 })), null);
  assert.deepEqual(await safeReadJson<{ ok: boolean }>(new Response('{"ok":true}', { status: 200 })), { ok: true });

  for (const rel of [
    "src/components/book/ai/use-teacher-panel.ts",
    "src/components/book/ai/use-story-maker.ts",
    "src/components/book/ai/use-free-chat.ts",
    "src/hooks/use-word-memory-image.ts",
    "src/components/book/class/use-live-player.ts",
  ]) {
    const src = read(rel);
    assert.ok(src.includes("aliveRef"), `${rel} must guard async state with aliveRef`);
    assert.ok(src.includes("safeReadJson"), `${rel} must use safeReadJson`);
  }

  assert.ok(read("src/components/book/ai/use-free-chat.ts").includes('typeof resData.reply === "string"'));
  assert.ok(read("src/hooks/use-word-memory-image.ts").includes("activeWordRef.current !== reqWord"));
  assert.ok(read("src/hooks/use-word-notes.ts").includes('export { useWordMemoryImage } from "./use-word-memory-image"'));
  assert.ok(read("src/components/book/compare-view.tsx").includes("new AbortController()"));
  assert.ok(read("src/components/book/class/use-live-player.ts").includes("pollAbortRef"));
  assert.ok(read("src/components/book/class/use-live-player.ts").includes("answerAbortRef"));
  assert.ok(read("src/components/book/games/quiz/quiz-actions.ts").includes("signal?: AbortSignal"));
  assert.ok(read("src/components/book/games/speed-quiz/ai.ts").includes("safeReadJson"));
  assert.ok(read("src/components/book/ai/use-error-analysis.ts").includes("safeReadJson"));
  assert.ok(read("src/components/book/dictionary/use-universal-dict-lookup.ts").includes("safeReadJson"));
  assert.ok(read("src/components/book/class/class-role-forms.tsx").includes("safeReadJson"));
  assert.ok(read("src/components/book/class/teacher-recover-form.tsx").includes("safeReadJson"));
  assert.ok(read("src/components/book/class/use-teacher-dashboard.ts").includes("safeReadJson"));
});

test("فاز ۱۲۷: گارد ۵۰۰ مسیرهای GET و عدم تکرار صف آفلاین هنگام پاسخ 200/201 معیوب در پیشنهادها", async () => {
  for (const rel of [
    "src/app/api/notes/route.ts",
    "src/app/api/srs/route.ts",
    "src/app/api/progress/route.ts",
    "src/app/api/profile/route.ts",
    "src/app/api/dictionary-lookup/route.ts",
  ]) {
    const src = read(rel);
    assert.ok(src.includes("catch (e)"), `${rel} GET must handle exceptions`);
    assert.ok(src.includes("status: 500"), `${rel} GET must return status 500 JSON on failure`);
  }

  const store = new Map<string, string>();
  const mockStorage = {
    get length() { return store.size; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    getItem(k: string) { return store.get(k) ?? null; },
    setItem(k: string, v: string) { store.set(k, String(v)); },
    removeItem(k: string) { store.delete(k); },
    clear() { store.clear(); },
  };
  const prevWin = (globalThis as { window?: unknown }).window;
  const prevLs = (globalThis as { localStorage?: unknown }).localStorage;
  const prevFetch = globalThis.fetch;

  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: { localStorage: mockStorage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } },
    configurable: true,
  });

  try {
    globalThis.fetch = (async () => new Response("not-json", { status: 201 })) as typeof fetch;
    const postRes = await postSuggestionItem("پیشنهاد تست جدید");
    assert.equal(postRes.ok, true);
    assert.equal(postRes.queued, undefined);
    assert.equal(store.get(OFFLINE_QUEUE_KEY), undefined);

    globalThis.fetch = (async () => new Response("not-json", { status: 200 })) as typeof fetch;
    const voteRes = await putSuggestionVote({ id: "real-1", text: "x", votes: 4, createdAt: "" });
    assert.equal(voteRes, 5);
    assert.equal(store.get(OFFLINE_QUEUE_KEY), undefined);

    rememberVote("offline-1700000000");
    assert.ok(getVotesSnapshot().includes("offline-1700000000"));
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ ok: true, items: [], myVotes: ["real-2"] }), { status: 200 })) as typeof fetch;
    await fetchSuggestionsList();
    const after = getVotesSnapshot();
    assert.equal(after.some((id) => id.startsWith("offline-")), false);
    assert.ok(after.includes("real-2"));
    assert.ok(JSON.parse(store.get(VOTES_KEY) ?? "[]").includes("real-2"));
  } finally {
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWin, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevLs, configurable: true });
  }
});

test("فاز ۱۲۸: تفکیک کش ?book= در SW، انتقال کد SW از layout، تصاویر PWA، aria-live، reduced-motion و سقف ۲۰۰ خط", () => {
  const swSrc = read("public/sw.js");
  assert.ok(swSrc.includes("resolveNavigationCacheKey"));
  const navStart = swSrc.indexOf("async function handleNavigation");
  const navEnd = swSrc.indexOf("async function handleStatic");
  const navSection = swSrc.slice(navStart, navEnd);
  assert.ok(navSection.includes("cache.match(cacheKey)"));
  assert.equal(navSection.includes("ignoreSearch"), false);

  const layoutSrc = read("src/app/layout.tsx");
  assert.equal(layoutSrc.includes("visionone-v3"), false);
  assert.equal(layoutSrc.includes("getRegistrations"), false);

  const pwaRegSrc = read("src/components/book/pwa-register.tsx");
  assert.ok(pwaRegSrc.includes("visionone-v3"));
  assert.ok(pwaRegSrc.includes("controllerchange"));
  assert.ok(pwaRegSrc.includes(".update()"));

  const pwaGuideSrc = read("src/components/book/pwa-install-guide.tsx");
  assert.equal((pwaGuideSrc.match(/referrerPolicy="no-referrer"/g) ?? []).length, 2);

  assert.ok(read("src/components/book/ai/free-chat.tsx").includes('aria-live="polite"'));
  assert.ok(read("src/components/book/lookup/sentence-check-widget.tsx").includes('aria-live="polite"'));
  assert.ok(read("src/components/book/ai/use-free-chat.ts").includes("prefers-reduced-motion: reduce"));
  assert.ok(read("src/components/book/ai/use-persona-chat.ts").includes("scrollBehaviorForMotion"));

  const allFiles = [
    ...collectSrcFiles(path.join(ROOT, "src")),
    ...fs.readdirSync(path.join(ROOT, "mini-services/duel-service"))
      .filter((n) => n.endsWith(".ts"))
      .map((n) => path.join(ROOT, "mini-services/duel-service", n)),
  ];
  const oversized = allFiles
    .map((f) => ({ rel: path.relative(ROOT, f).replace(/\\/g, "/"), lines: fs.readFileSync(f, "utf8").split("\n").length }))
    .filter((x) => x.lines > 200);
  assert.deepEqual(oversized, []);
});
