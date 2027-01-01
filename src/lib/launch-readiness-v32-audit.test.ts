import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { POST as attemptsPost } from "@/app/api/attempts/route";
import { POST as asrPost } from "@/app/api/asr/route";
import { POST as ttsPost } from "@/app/api/tts/route";
import { sendToAsr } from "@/lib/asr-client";
import {
  ensureWordAtlasIndex,
  resetWordAtlasCacheForTest,
  resolveWordAtlasMedia,
} from "@/lib/word-atlas/resolver";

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

test("فاز ۱۲۱-۱ و ۱۲۱-۲: حذف فالبک ۴۰۴ Atlas، عدم ارسال درخواست حدسی و قابلیت Retry ایندکس", async () => {
  const hookSrc = readSrc("src/hooks/use-word-atlas-image.ts");
  assert.equal(hookSrc.includes("/atlas/thumb/"), false);
  assert.equal(hookSrc.includes("/atlas/img/"), false);
  assert.equal(hookSrc.includes("localFallbackSlugs"), false);

  const resolverSrc = readSrc("src/lib/word-atlas/resolver.ts");
  assert.ok(resolverSrc.includes("CHUNK_CACHE_MAX = 40"));
  assert.ok(resolverSrc.includes("signal?: AbortSignal"));

  resetWordAtlasCacheForTest();
  assert.equal(resolveWordAtlasMedia("gave"), null);
  assert.equal(resolveWordAtlasMedia("protect")?.atlasSlug, "protect");
  assert.equal(resolveWordAtlasMedia("tiger")?.atlasSlug, "tiger");

  const origFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    if (calls === 1) return new Response("offline", { status: 503 });
    return new Response(JSON.stringify({ words: [["give", "gave", "", "/ɡɪv/", 0, 0, 1]] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  try {
    const first = await ensureWordAtlasIndex();
    assert.equal(first.size, 0);
    const second = await ensureWordAtlasIndex();
    assert.equal(second.size, 2);
    assert.equal(resolveWordAtlasMedia("gave")?.atlasSlug, "give");
  } finally {
    resetWordAtlasCacheForTest();
    globalThis.fetch = origFetch;
  }
});

test("فاز ۱۲۱-۳: بازگرداندن 400 برای JSON معیوب در APIها و حذف preload بی‌مصرف فونت", async () => {
  const mkReq = (url: string, ip: string) =>
    new NextRequest(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: "{bad-json",
    });

  const [rAttempts, rTts, rAsr] = await Promise.all([
    attemptsPost(mkReq("http://localhost/api/attempts", "10.21.0.1")),
    ttsPost(mkReq("http://localhost/api/tts", "10.21.0.2")),
    asrPost(mkReq("http://localhost/api/asr", "10.21.0.3")),
  ]);
  assert.equal(rAttempts.status, 400);
  assert.equal(rTts.status, 400);
  assert.equal(rAsr.status, 400);

  const progressSrc = readSrc("src/app/api/progress/route.ts");
  assert.ok(progressSrc.includes("await req.json()"));
  assert.ok(progressSrc.includes("status: 400"));

  const layoutSrc = readSrc("src/app/layout.tsx");
  assert.equal(layoutSrc.includes("/fonts/Vazirmatn-var.woff2"), false);
});

test("فاز ۱۲۲: لغو آسنکرون و ایزوله‌سازی bookId در دیکشنری، دفتر خطاها، نبض، کلاس، ASR و Cloze AI", async () => {
  const dictSrc = readSrc("src/components/book/dictionary/smart-dict-search-bar.tsx");
  assert.ok(dictSrc.includes("suggestAbortRef"));
  assert.ok(dictSrc.includes("seqRef"));

  const nbSrc = readSrc("src/components/book/notebook/use-notebook.ts");
  assert.ok(nbSrc.includes("practiceAbortRef"));
  assert.ok(nbSrc.includes("bookIdRef.current === reqBook"));

  const pulseSrc = readSrc("src/lib/use-daily-pulse.ts");
  assert.ok(pulseSrc.includes("new AbortController()"));
  assert.ok(pulseSrc.includes("scoped.bookId !== bookId"));

  const snapSrc = readSrc("src/lib/use-class-snapshot.ts");
  assert.ok(snapSrc.includes("new AbortController()"));
  assert.ok(snapSrc.includes("ctrl.abort?.abort()"));

  const asrRes = await sendToAsr(new Blob(["abc"], { type: "audio/webm" }), AbortSignal.abort());
  assert.equal(asrRes.error, "ارسال لغو شد");

  const asrClientSrc = readSrc("src/lib/asr-client.ts");
  assert.ok(asrClientSrc.includes("let cancelled = false"));
  assert.ok(asrClientSrc.includes("uploadCtrl?.abort()"));

  const clozeAiSrc = readSrc("src/components/book/games/cloze/ai-client.ts");
  assert.ok(clozeAiSrc.includes("signal?: AbortSignal"));
  const clozeHookSrc = readSrc("src/components/book/games/cloze/use-cloze-game.ts");
  assert.ok(clozeHookSrc.includes("aiAbortRef"));
  assert.ok(clozeHookSrc.includes("roundSeqRef"));
});

test("فاز ۱۲۳: قفل کتاب دوئل، محافظت خطای پروفایل، پشتیبانی 429/408 در همگام‌سازی و گارد کلاس", () => {
  const duelHookSrc = readSrc("src/components/book/games/duel/use-duel-socket.ts");
  const duelListenSrc = readSrc("src/components/book/games/duel/socket-listeners.ts");
  assert.ok(duelHookSrc.includes("matchBookIdRef"));
  assert.ok(duelListenSrc.includes("ctx.matchBookIdRef.current || ctx.idRef.current"));

  const authSrc = readSrc("src/components/book/profile/auth-panel.tsx");
  const profileReqSrc = readSrc("src/components/book/profile/profile-requests.ts");
  const backupSrc = readSrc("src/components/book/profile/backup-restore-panel.tsx");
  assert.ok(authSrc.includes("busyRef"));
  assert.ok(authSrc.includes("patchProfileRequest"));
  assert.ok(profileReqSrc.includes(".json().catch(() => null)"));
  assert.ok(backupSrc.includes("res.json().catch(() => null)"));

  const accSyncSrc = readSrc("src/lib/account-sync.ts");
  const srsSyncSrc = readSrc("src/lib/srs-sync.ts");
  assert.ok(accSyncSrc.includes("res.status === 429 || res.status === 408"));
  assert.ok(srsSyncSrc.includes("res.status === 429 || res.status === 408"));
  assert.ok(srsSyncSrc.includes("pullInFlight"));

  const assignHookSrc = readSrc("src/components/book/class/use-teacher-assignments.ts");
  const studentAssignSrc = readSrc("src/components/book/class/student-panels.tsx");
  const studentNotifSrc = readSrc("src/components/book/class/student-notifications-card.tsx");
  assert.ok(assignHookSrc.includes("activeCodeRef.current === reqCode"));
  assert.ok(studentAssignSrc.includes("activeCodeRef.current === reqCode"));
  assert.ok(studentNotifSrc.includes("activeCodeRef.current === reqCode"));
});

test("فاز ۱۲۴: قفل مطلق سقف ۲۰۰ خط کد خام در کل فایل‌های غیر داده‌ای src/", () => {
  const files = collectSrcFiles(path.join(ROOT, "src"));
  const oversized = files
    .map((f) => ({ rel: path.relative(ROOT, f).replace(/\\/g, "/"), lines: fs.readFileSync(f, "utf8").split("\n").length }))
    .filter((x) => x.lines > 200);
  assert.deepEqual(oversized, []);
});
