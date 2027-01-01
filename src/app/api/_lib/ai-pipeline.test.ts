import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { BoundedCache, sha1Of } from "./ai-guard";
import {
  AiPipelineConfig,
  ZaiClientLike,
  executeAiJsonTask,
  extractJsonObject,
  parseAiJson,
  secondsToTehranMidnight,
} from "./ai-pipeline";

function makeJsonRequest(body: unknown, ip = "10.20.30.40"): NextRequest {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  return new NextRequest("http://localhost:3000/api/test-ai", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: payload,
  });
}

describe("ai-pipeline pure utilities", () => {
  it("extracts JSON object from markdown fences and prose", () => {
    const raw =
      'Here is the output:\n```json\n{"title":"Hello","count":3}\n```\nThanks!';
    assert.deepEqual(extractJsonObject(raw), { title: "Hello", count: 3 });
    assert.equal(extractJsonObject("No braces here"), null);
    assert.equal(extractJsonObject("{invalid json}"), null);
  });

  it("parses and validates structured JSON via parseAiJson", () => {
    const res = parseAiJson('Result: {"score": 95}', (obj) => {
      if (!obj || typeof obj !== "object") return null;
      const score = (obj as { score?: unknown }).score;
      return typeof score === "number" && score >= 50 ? { score } : null;
    });
    assert.deepEqual(res, { score: 95 });

    const rejected = parseAiJson('Result: {"score": 10}', (obj) => {
      const score = (obj as { score?: number }).score ?? 0;
      return score >= 50 ? { score } : null;
    });
    assert.equal(rejected, null);
  });

  it("computes positive seconds to Tehran midnight", () => {
    const secs = secondsToTehranMidnight(Date.UTC(2025, 4, 10, 12, 0, 0));
    assert.equal(typeof secs, "number");
    assert.ok(secs >= 1 && secs <= 86400);
  });
});

describe("executeAiJsonTask pipeline", () => {
  it("handles validation, retry nudge, caching, and daily quota", async () => {
    const cache = new BoundedCache(10);
    let llmCalls = 0;

    const mockClient: ZaiClientLike = {
      chat: {
        completions: {
          async create({ messages }) {
            llmCalls += 1;
            if (llmCalls === 1) {
              return { choices: [{ message: { content: "Not valid JSON" } }] };
            }
            const lastMsg = messages[messages.length - 1]?.content ?? "";
            return {
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      answer: `Solved after nudge (${lastMsg.slice(0, 6)})`,
                    }),
                  },
                },
              ],
            };
          },
        },
      },
      images: {
        generations: {
          async create() {
            return { data: [] };
          },
        },
      },
    };

    const parseAnswer = (raw: string) =>
      parseAiJson(raw, (obj) => {
        const answer = (obj as { answer?: unknown })?.answer;
        return typeof answer === "string" ? { answer } : null;
      });

    const config: AiPipelineConfig<{ word: string }, { answer: string }> = {
      guard: { key: "test-pipe:post", limit: 10, windowMs: 60_000 },
      parseBodyError: "بدنه نامعتبر",
      parseInput(body) {
        const word = (body as { word?: string })?.word?.trim() ?? "";
        if (!word) return { ok: false, error: "واژه الزامی است" };
        return { ok: true, data: { word } };
      },
      cache: {
        store: cache,
        keyOf: (input) => sha1Of(input.word.toLowerCase()),
        deserialize: (raw) => parseAnswer(raw),
      },
      quota: {
        scope: "test-pipe-quota",
        limit: 1,
        error: "سهمیه تمام شد",
        includeRetryAfter: true,
      },
      buildMessages: (input) => [{ role: "user", content: input.word }],
      parseOutput: (raw) => parseAnswer(raw),
      retry: {
        maxAttempts: 2,
        nudgePrompt: "Please output JSON only",
      },
      formatResponse: (out, cached) => (cached ? { ...out, cached: true } : { ...out }),
      emptyError: { message: "خروجی نامعتبر" },
      serverError: { message: "خطای سرور" },
      logLabel: "test-pipe",
    };

    const badReq = makeJsonRequest({ word: "   " }, "10.0.0.1");
    const badRes = await executeAiJsonTask(badReq, config, async () => mockClient);
    assert.equal(badRes.status, 400);

    const firstReq = makeJsonRequest({ word: "apple" }, "10.0.0.1");
    const firstRes = await executeAiJsonTask(firstReq, config, async () => mockClient);
    assert.equal(firstRes.status, 200);
    const firstJson = await firstRes.json();
    assert.equal(firstJson.cached, undefined);
    assert.equal(llmCalls, 2);

    const cachedReq = makeJsonRequest({ word: "apple" }, "10.0.0.1");
    const cachedRes = await executeAiJsonTask(cachedReq, config, async () => mockClient);
    assert.equal(cachedRes.status, 200);
    const cachedJson = await cachedRes.json();
    assert.equal(cachedJson.cached, true);
    assert.equal(llmCalls, 2);

    const quotaReq = makeJsonRequest({ word: "banana" }, "10.0.0.1");
    const quotaRes = await executeAiJsonTask(quotaReq, config, async () => mockClient);
    assert.equal(quotaRes.status, 429);
    assert.ok(Number(quotaRes.headers.get("Retry-After")) >= 1);
  });
});
