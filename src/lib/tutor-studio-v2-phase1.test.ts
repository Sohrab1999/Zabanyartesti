import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { BoundedCache, consumeDailyQuotaWithInfo, peekDailyQuota, sha1Of } from "../app/api/_lib/ai-guard";
import {
  AI_QUOTA_LIMIT_HEADER,
  AI_QUOTA_REMAINING_HEADER,
  type AiPipelineConfig,
  type ZaiClientLike,
  executeAiJsonTask,
} from "../app/api/_lib/ai-pipeline";
import { ERROR_ANALYSIS_RESPONSE_SCHEMA, STORY_RESPONSE_SCHEMA } from "../app/api/_lib/ai-schemas";
import { POST as postTutor } from "../app/api/tutor/route";
import { POST as postStory } from "../app/api/ai-story/route";
import { readAiQuota } from "../components/book/ai/ai-pipeline";
import { buildGeminiRequest } from "./zai-contents";

function makeReq(url: string, body: unknown, ip: string): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

test("Phase 1-1: buildGeminiRequest preserves structured multi-turn roles and merges adjacent same-role turns", () => {
  const prepared = buildGeminiRequest([
    { role: "assistant", content: "You are a helpful English tutor." },
    { role: "user", content: "Hi!" },
    { role: "user", content: "Help me with will vs going to." },
    { role: "assistant", content: "Sure, let's practice!" },
    { role: "user", content: "Give me an example." },
  ]);

  assert.equal(prepared.systemInstruction, "You are a helpful English tutor.");
  assert.equal(prepared.contents.length, 3);
  assert.equal(prepared.contents[0]?.role, "user");
  assert.equal(prepared.contents[0]?.parts.length, 2);
  assert.equal(prepared.contents[1]?.role, "model");
  assert.equal(prepared.contents[1]?.parts[0]?.text, "Sure, let's practice!");
  assert.equal(prepared.contents[2]?.role, "user");

  const empty = buildGeminiRequest([]);
  assert.equal(empty.contents.length, 1);
  assert.equal(empty.contents[0]?.parts[0]?.text, "Hello");
});

test("Phase 1-2: consumeDailyQuotaWithInfo and peekDailyQuota accurately track remaining quota", () => {
  const key = `phase1-quota-test:${Date.now()}`;
  assert.deepEqual(peekDailyQuota(key, 3), { remaining: 3, limit: 3 });

  const first = consumeDailyQuotaWithInfo(key, 3);
  assert.deepEqual(first, { allowed: true, remaining: 2, limit: 3 });
  assert.deepEqual(peekDailyQuota(key, 3), { remaining: 2, limit: 3 });

  assert.deepEqual(consumeDailyQuotaWithInfo(key, 3), { allowed: true, remaining: 1, limit: 3 });
  assert.deepEqual(consumeDailyQuotaWithInfo(key, 3), { allowed: true, remaining: 0, limit: 3 });
  assert.deepEqual(consumeDailyQuotaWithInfo(key, 3), { allowed: false, remaining: 0, limit: 3 });
});

test("Phase 1-3 & 1-5: fallback replies are NEVER cached, responseSchema forwards, and quota headers parse cleanly", async () => {
  const cache = new BoundedCache(10);
  let online = false;
  let capturedSchema: unknown = null;
  let capturedMime: string | undefined;

  const mockClient: ZaiClientLike = {
    chat: {
      completions: {
        async create(args) {
          capturedSchema = args.responseSchema ?? null;
          capturedMime = args.responseMimeType;
          if (!online) throw new Error("Simulated transient outage");
          return { choices: [{ message: { content: "LIVE_GEMINI_ANSWER" } }] };
        },
      },
    },
    images: { generations: { async create() { return { data: [] }; } } },
  };

  const config: AiPipelineConfig<{ q: string }, string> = {
    guard: { key: "p1-cache-guard", limit: 10, windowMs: 60_000 },
    parseInput: (raw) => ({ ok: true, data: { q: String((raw as { q?: string })?.q ?? "hello") } }),
    cache: { store: cache, keyOf: ({ q }) => sha1Of(q) },
    quota: { scope: `p1-pipe-${Date.now()}`, limit: 4, error: "سهمیه تمام شد" },
    buildMessages: ({ q }) => [{ role: "user", content: q }],
    responseSchema: STORY_RESPONSE_SCHEMA,
    parseOutput: (raw) => (raw.trim() ? raw.trim() : null),
    fallback: () => "LOCAL_FALLBACK_ANSWER",
    formatResponse: (reply, cached) => (cached ? { reply, cached: true } : { reply }),
    emptyError: { message: "empty" },
    serverError: { message: "err" },
    logLabel: "p1-test",
  };

  // 1) First request fails model -> fallback returned, MUST NOT be written to cache
  const res1 = await executeAiJsonTask(makeReq("http://localhost:3000/api/p1", { q: "river" }, "10.91.0.1"), config, async () => mockClient);
  assert.equal(res1.status, 200);
  assert.equal(res1.headers.get("X-AI-Fallback"), "pedagogical-local");
  assert.deepEqual(readAiQuota(res1), { remaining: 3, limit: 4 });
  assert.equal(capturedSchema, STORY_RESPONSE_SCHEMA);
  assert.equal(capturedMime, "application/json");
  const body1 = (await res1.json()) as { reply: string; fallback?: boolean; cached?: boolean };
  assert.equal(body1.reply, "LOCAL_FALLBACK_ANSWER");
  assert.equal(body1.fallback, true);

  // 2) Model recovers -> same input MUST hit live model (not stale cached fallback)
  online = true;
  const res2 = await executeAiJsonTask(makeReq("http://localhost:3000/api/p1", { q: "river" }, "10.91.0.1"), config, async () => mockClient);
  assert.equal(res2.status, 200);
  assert.equal(res2.headers.get("X-AI-Fallback"), null);
  assert.deepEqual(readAiQuota(res2), { remaining: 2, limit: 4 });
  const body2 = (await res2.json()) as { reply: string; cached?: boolean };
  assert.equal(body2.reply, "LIVE_GEMINI_ANSWER");
  assert.equal(body2.cached, undefined);

  // 3) Third request hits cache -> quota NOT decremented and headers still present
  const res3 = await executeAiJsonTask(makeReq("http://localhost:3000/api/p1", { q: "river" }, "10.91.0.1"), config, async () => mockClient);
  assert.equal(res3.status, 200);
  assert.deepEqual(readAiQuota(res3), { remaining: 2, limit: 4 });
  const body3 = (await res3.json()) as { reply: string; cached?: boolean };
  assert.equal(body3.cached, true);
});

test("Phase 1-4 & 1-6: offline routes emit quota headers, schemas exist, zero 🌱 emoji, and <= 200 lines", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const emptyCtx = { params: Promise.resolve({}) };
    const tutorRes = await postTutor(
      makeReq("http://localhost:3000/api/tutor", { messages: [{ role: "user", content: "Hello" }] }, "10.92.0.5"),
      emptyCtx,
    );
    assert.equal(tutorRes.status, 200);
    assert.equal(tutorRes.headers.get("X-AI-Fallback"), "pedagogical-local");
    assert.ok(tutorRes.headers.get(AI_QUOTA_REMAINING_HEADER) !== null);
    assert.equal(tutorRes.headers.get(AI_QUOTA_LIMIT_HEADER), "30");

    const storyRes = await postStory(
      makeReq("http://localhost:3000/api/ai-story", { words: ["forest", "planet", "future"], lesson: 1 }, "10.92.0.6"),
      emptyCtx,
    );
    assert.equal(storyRes.status, 200);
    assert.equal(storyRes.headers.get(AI_QUOTA_LIMIT_HEADER), "20");
    assert.ok(readAiQuota(storyRes) !== null);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }

  assert.ok(STORY_RESPONSE_SCHEMA.properties && ERROR_ANALYSIS_RESPONSE_SCHEMA.properties);

  const routeFiles = [
    "src/app/api/tutor/route.ts",
    "src/app/api/ai-teacher/route.ts",
    "src/app/api/ai-story/route.ts",
    "src/app/api/persona-chat/route.ts",
    "src/app/api/error-analysis/route.ts",
  ];
  for (const rel of routeFiles) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    assert.equal(src.includes("🌱"), false, `Unexpected raw emoji 🌱 in ${rel}`);
  }

  const allPhase1Files = [
    ...routeFiles,
    "src/lib/zai-contents.ts",
    "src/lib/zai-shim.ts",
    "src/app/api/_lib/ai-guard.ts",
    "src/app/api/_lib/ai-pipeline-helpers.ts",
    "src/app/api/_lib/ai-pipeline.ts",
    "src/app/api/_lib/ai-schemas.ts",
    "src/components/book/ai/ai-pipeline.ts",
    "src/lib/tutor-studio-v2-phase1.test.ts",
  ];
  for (const rel of allPhase1Files) {
    const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
