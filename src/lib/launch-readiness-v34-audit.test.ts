import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { ensureWavBuffer, isWavBuffer, pcmToWav } from "./audio-fallback";
import { flushPendingObjectUrlRevokes, getPendingObjectUrlCount, scheduleObjectUrlRevoke } from "./download-blob";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import {
  ensureWordAtlasIndex,
  getWordAtlasIndexVersion,
  resetWordAtlasCacheForTest,
  resolveWordAtlasMedia,
  subscribeWordAtlasIndex,
} from "./word-atlas/resolver";
import { GEMINI_TEXT_MODEL, normalizeAsrMimeType } from "./zai-shim";
import { saveAttempt } from "../components/book/games/shared";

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

test("فاز ۱۲۹: هم‌ترازی مدل Gemini، MIME ضبط ASR و گارد هدر RIFF/WAVE در TTS", () => {
  assert.equal(GEMINI_TEXT_MODEL, "gemini-4-hydrogen");
  const shimSrc = read("src/lib/zai-shim.ts");
  assert.equal(shimSrc.includes('"gemini-3.8-flash"'), false);
  assert.equal(normalizeAsrMimeType("audio/webm;codecs=opus"), "audio/webm");
  assert.equal(normalizeAsrMimeType("AUDIO/MP4"), "audio/mp4");
  assert.equal(normalizeAsrMimeType("audio/ogg;codecs=opus"), "audio/ogg");
  assert.equal(normalizeAsrMimeType("application/octet-stream"), "audio/wav");

  const asrSrc = read("src/app/api/asr/route.ts");
  assert.ok(asrSrc.includes("mimeType: rawMime"));

  const pcm = Buffer.alloc(64, 1);
  const wavOnce = pcmToWav(pcm);
  assert.equal(isWavBuffer(pcm), false);
  assert.equal(isWavBuffer(wavOnce), true);
  assert.equal(ensureWavBuffer(pcm).length, 44 + 64);
  assert.equal(ensureWavBuffer(wavOnce), wavOnce);
  assert.ok(read("src/app/api/tts/route.ts").includes("ensureWavBuffer("));
});

test("فاز ۱۳۰: صف ۴۲۹/۴۰۸ و ایونت 2xx غیرJSON در saveAttempt، ایزولاسیون AbortSignal اطلس و حذف .json() خام", async () => {
  const store = new Map<string, string>();
  const dispatched: string[] = [];
  const mockLs = {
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

  Object.defineProperty(globalThis, "localStorage", { value: mockLs, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: mockLs,
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent(ev: Event) { dispatched.push(ev.type); return true; },
    },
    configurable: true,
  });

  try {
    globalThis.fetch = (async () => new Response("", { status: 429 })) as typeof fetch;
    saveAttempt("vision-one", "memory", { lesson: 1, total: 6, correct: 6, duration: 20 });
    await new Promise((r) => setTimeout(r, 15));
    globalThis.fetch = (async () => new Response("", { status: 408 })) as typeof fetch;
    saveAttempt("vision-one", "memory", { lesson: 1, total: 6, correct: 5, duration: 25 });
    await new Promise((r) => setTimeout(r, 15));
    const queued = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as unknown[];
    assert.equal(queued.length, 2);

    globalThis.fetch = (async () => new Response("<html>ok</html>", { status: 200 })) as typeof fetch;
    saveAttempt("vision-one", "memory", { lesson: 1, total: 6, correct: 6, duration: 18 });
    await new Promise((r) => setTimeout(r, 15));
    assert.ok(dispatched.includes("visionone:attempt-saved"));

    resetWordAtlasCacheForTest();
    let notified = 0;
    const unsub = subscribeWordAtlasIndex(() => { notified += 1; });
    assert.equal(getWordAtlasIndexVersion(), 0);
    assert.equal(resolveWordAtlasMedia("ability"), null);
    let resolveFetch!: (res: Response) => void;
    let fetchCount = 0;
    globalThis.fetch = (() => {
      fetchCount += 1;
      return new Promise<Response>((r) => { resolveFetch = r; });
    }) as unknown as typeof fetch;
    const ac1 = new AbortController();
    const ac2 = new AbortController();
    const p1 = ensureWordAtlasIndex(ac1.signal);
    const p2 = ensureWordAtlasIndex(ac2.signal);
    ac1.abort();
    assert.equal((await p1).size, 0);
    resolveFetch(new Response(JSON.stringify({ words: [["ability", "ability", "", "/əˈbɪl.ə.ti/", 1, 2, 1]] }), { status: 200 }));
    const idxMap = await p2;
    unsub();
    assert.equal(fetchCount, 1);
    assert.equal(notified, 1);
    assert.equal(getWordAtlasIndexVersion(), 1);
    assert.equal(idxMap.get("ability")?.slug, "ability");
    assert.equal(resolveWordAtlasMedia("ability")?.atlasSlug, "ability");
  } finally {
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWin, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevLs, configurable: true });
  }

  for (const rel of [
    "src/lib/word-atlas/resolver.ts", "src/components/book/games/shared.ts",
    "src/components/book/class/use-class-challenge.ts", "src/lib/class-store.ts",
    "src/lib/class-poll.ts", "src/lib/use-class-snapshot.ts",
    "src/hooks/use-stats-dashboard.ts", "src/components/book/kpi-dashboard.tsx",
    "src/components/book/shell/use-global-search.ts", "src/components/book/notebook/use-notebook.ts",
    "src/components/book/home-view.tsx", "src/components/book/rewards/rewards-leaderboard.tsx",
    "src/components/book/game-leaderboard.tsx",
  ]) {
    const src = read(rel);
    assert.ok(src.includes("safeReadJson"), `${rel} must use safeReadJson`);
    assert.equal(/\.\s*json\s*\(/.test(src), false, `${rel} must not call raw .json()`);
  }
});

test("فاز ۱۳۱ و ۱۳۲: تایمرهای حافظه، WebGL context loss/صوت FPS، رجیستری revoke، referrerPolicy، A11y و سقف ۲۰۰ خط", () => {
  const memSrc = read("src/components/book/games/memory/use-memory-game.ts");
  assert.ok(memSrc.includes("lockTimerRef") && memSrc.includes("clearLockTimer"));

  const fpsDom = read("src/components/book/games/fps/scene/input-dom-handlers.ts");
  assert.ok(fpsDom.includes("webglcontextlost") && fpsDom.includes("webglcontextrestored") && fpsDom.includes("e.preventDefault()"));
  assert.ok(read("src/components/book/games/fps/audio-core.ts").includes("export function disposeAudioCtx"));
  assert.ok(read("src/components/book/games/fps/hooks/use-fps-session.ts").includes("disposeAudioCtx()"));

  const origRevoke = URL.revokeObjectURL;
  const revoked: string[] = [];
  URL.revokeObjectURL = (u: string) => revoked.push(u);
  try {
    scheduleObjectUrlRevoke("blob:test-1", 5000);
    assert.equal(getPendingObjectUrlCount() >= 1, true);
    flushPendingObjectUrlRevokes();
    assert.equal(getPendingObjectUrlCount(), 0);
    assert.ok(revoked.includes("blob:test-1"));
  } finally {
    URL.revokeObjectURL = origRevoke;
  }
  assert.ok(read("src/lib/progress-backup.ts").includes("downloadBlob("));
  assert.ok(read("src/components/book/games/kit/result-share.ts").includes("downloadBlob("));

  for (const rel of [
    "src/components/book/games/memory/visual-card-face.tsx",
    "src/components/book/games/hangman/visual-hint-card.tsx",
    "src/components/book/games/listening/visual-clue-badge.tsx",
    "src/components/book/atlas/vocab-lightbox.tsx",
    "src/components/book/atlas/vocab-illustration.tsx",
    "src/components/book/lookup/lookup-meaning-tab.tsx",
    "src/components/book/brochure/brochure-sections.tsx",
  ]) {
    assert.ok(read(rel).includes('referrerPolicy="no-referrer"'), `${rel} must set referrerPolicy="no-referrer"`);
  }
  const lbSrc = read("src/components/book/atlas/vocab-lightbox.tsx");
  assert.ok(lbSrc.includes('role="dialog"') && lbSrc.includes('aria-modal="true"') && lbSrc.includes("prevFocused"));
  assert.ok(read("src/components/book/global-search.tsx").includes('aria-live="polite"'));

  const layoutSrc = read("src/app/layout.tsx");
  assert.ok(layoutSrc.includes("<head suppressHydrationWarning>"));
  assert.ok(layoutSrc.includes("<body\n        suppressHydrationWarning"));
  assert.ok(read("src/components/ui/sonner.tsx").includes("useIsDark"));
  assert.equal(read("src/components/book/home/command-hub/today-mission-strip.tsx").includes('typeof window !== "undefined" ? getTodayReview()'), false);

  const allFiles = [
    ...collectSrcFiles(path.join(ROOT, "src")),
    ...fs.readdirSync(path.join(ROOT, "mini-services/duel-service")).filter((n) => n.endsWith(".ts"))
      .map((n) => path.join(ROOT, "mini-services/duel-service", n)),
  ];
  const oversized = allFiles
    .map((f) => ({ rel: path.relative(ROOT, f).replace(/\\/g, "/"), lines: fs.readFileSync(f, "utf8").split("\n").length }))
    .filter((x) => x.lines > 200);
  assert.deepEqual(oversized, []);
});
