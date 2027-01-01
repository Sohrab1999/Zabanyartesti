import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { POST as postErrorAnalysis } from "@/app/api/error-analysis/route";
import { POST as postSimilarQuestion } from "@/app/api/similar-question/route";
import { POST as postGameHint } from "@/app/api/game-hint/route";
import { POST as postTts } from "@/app/api/tts/route";
import { POST as postAsr } from "@/app/api/asr/route";
import { isValidAnalysis } from "@/components/book/ai/use-error-analysis";
import { isSimilarPayload } from "@/app/api/similar-question/schema";

const routeCtx = { params: Promise.resolve({}) };

function makePostRequest(url: string, body: unknown, ip = "10.55.66.77"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

test("Step 5-1: /api/error-analysis, /api/similar-question, and /api/game-hint return 200 via local fallback without GEMINI_API_KEY", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    // 1. /api/error-analysis
    const eaRes = await postErrorAnalysis(
      makePostRequest(
        "http://localhost:3000/api/error-analysis",
        {
          questions: [
            {
              text: "She ___ to school yesterday.",
              options: ["went", "go", "goes", "going"],
              answer: 0,
              category: "grammar",
            },
            {
              text: "We should take care ___ nature.",
              options: ["of", "in", "on", "at"],
              answer: 0,
              category: "vocabulary",
            },
          ],
          book: { id: "collocations", title: "۱۰۰۰ کالوکیشن کاربردی" },
        },
        "10.55.66.1",
      ),
      routeCtx,
    );
    assert.equal(eaRes.status, 200);
    const eaJson = (await eaRes.json()) as { analysis?: unknown };
    assert.equal(isValidAnalysis(eaJson.analysis), true);
    if (isValidAnalysis(eaJson.analysis)) {
      assert.equal(eaJson.analysis.drill.length, 4);
    }

    // 2. /api/similar-question
    const srcText = "They ___ basketball every Friday.";
    const srcOptions = ["play", "plays", "played", "playing"];
    const sqRes = await postSimilarQuestion(
      makePostRequest(
        "http://localhost:3000/api/similar-question",
        {
          text: srcText,
          options: srcOptions,
          answer: 0,
          category: "grammar",
          book: { id: "hill-intro", title: "Introductory Steps" },
        },
        "10.55.66.2",
      ),
      routeCtx,
    );
    assert.equal(sqRes.status, 200);
    const sqJson = (await sqRes.json()) as { question?: unknown };
    assert.equal(isSimilarPayload(sqJson.question, srcText, srcOptions), true);

    // 3. /api/game-hint
    const ghRes = await postGameHint(
      makePostRequest(
        "http://localhost:3000/api/game-hint",
        {
          game: "speed-quiz",
          mistakes: [{ prompt: "make a mistake", answer: "اشتباه کردن", chosen: "تصمیم گرفتن" }],
        },
        "10.55.66.3",
      ),
      routeCtx,
    );
    assert.equal(ghRes.status, 200);
    const ghJson = (await ghRes.json()) as { hint?: string };
    assert.ok(typeof ghJson.hint === "string" && ghJson.hint.includes("اشتباه کردن"));
  } finally {
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});

test("Step 5-2: /api/tts and /api/asr return 200 with valid WAV / fallback payload when cloud audio SDK is unavailable", async () => {
  // 1. /api/tts returns 200 audio/wav with RIFF header
  const ttsRes = await postTts(
    makePostRequest(
      "http://localhost:3000/api/tts",
      { text: "Practice makes perfect in learning English.", voice: "jam", speed: 1 },
      "10.55.66.4",
    ),
  );
  assert.equal(ttsRes.status, 200);
  assert.equal(ttsRes.headers.get("Content-Type"), "audio/wav");
  const wavBuf = Buffer.from(await ttsRes.arrayBuffer());
  assert.ok(wavBuf.length > 44);
  assert.equal(wavBuf.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(wavBuf.subarray(8, 12).toString("ascii"), "WAVE");

  // 2. /api/asr returns 200 with structured fallback text
  const fakeAudioBase64 = Buffer.alloc(1600, 1).toString("base64");
  const asrRes = await postAsr(
    makePostRequest(
      "http://localhost:3000/api/asr",
      { audioBase64: fakeAudioBase64, mime: "audio/webm", expectedText: "Good morning teacher" },
      "10.55.66.5",
    ),
  );
  assert.equal(asrRes.status, 200);
  const asrJson = (await asrRes.json()) as { text?: string; fallback?: string };
  assert.equal(asrJson.text, "Good morning teacher");
});

test("Phase 5: enforces the <= 200 line ceiling on all Phase 5 modified and created files", () => {
  const files = [
    "src/lib/ai-assessment-fallback.ts",
    "src/lib/audio-fallback.ts",
    "src/app/api/error-analysis/route.ts",
    "src/app/api/similar-question/route.ts",
    "src/app/api/game-hint/route.ts",
    "src/app/api/tts/route.ts",
    "src/app/api/asr/route.ts",
    "src/lib/speak.ts",
    "src/lib/phase5-ai-audio-resilience.test.ts",
  ];
  for (const rel of files) {
    const abs = path.resolve(process.cwd(), rel);
    const lines = fs.readFileSync(abs, "utf8").trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
  }
});
