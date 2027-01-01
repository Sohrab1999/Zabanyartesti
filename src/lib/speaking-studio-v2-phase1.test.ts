import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeDynamicRecordMs,
  MAX_DYNAMIC_RECORD_MS,
  MIN_RECORD_MS,
  onceEnd,
  splitParagraphIntoSentences,
  toneCls,
} from "./speaking-audio-utils";
import { sendToAsr } from "./asr-client";
import {
  defaultSpeakingStudioPrefs,
  recordScenarioCompletion,
  sanitizeSpeakingStudioPrefs,
  scenarioScoreKey,
  subscribeSpeakingStudioPrefs,
  notifySpeakingStudioPrefs,
} from "../components/book/speaking/speaking-prefs";

test("Phase 1.1: computeDynamicRecordMs scales smoothly between 6s and 25s", () => {
  assert.equal(computeDynamicRecordMs("environment"), MIN_RECORD_MS);
  assert.equal(computeDynamicRecordMs("two words"), MIN_RECORD_MS);
  const medium = computeDynamicRecordMs("We should protect endangered animals in nature.");
  assert.ok(medium > MIN_RECORD_MS && medium < MAX_DYNAMIC_RECORD_MS, `Expected bounded medium duration, got ${medium}`);
  const longPara = Array.from({ length: 45 }, () => "word").join(" ");
  assert.equal(computeDynamicRecordMs(longPara), MAX_DYNAMIC_RECORD_MS);
});

test("Phase 1.1: splitParagraphIntoSentences preserves abbreviations and aligns Persian translation", () => {
  const chunks = splitParagraphIntoSentences(
    "Mr. Kamali went to the museum. He saw many old things! Did he enjoy it?",
    "آقای کمالی به موزه رفت. او چیزهای قدیمی زیادی دید! آیا از آن لذت برد؟",
  );
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0].en, "Mr. Kamali went to the museum.");
  assert.equal(chunks[0].fa, "آقای کمالی به موزه رفت.");
  assert.equal(chunks[2].en, "Did he enjoy it?");
  assert.equal(chunks[2].fa, "آیا از آن لذت برد؟");

  const singleFa = splitParagraphIntoSentences(
    "First sentence. Second sentence.",
    "یک ترجمهٔ کلی برای کل پاراگراف.",
  );
  assert.equal(singleFa.length, 2);
  assert.equal(singleFa[0].fa, "یک ترجمهٔ کلی برای کل پاراگراف.");
  assert.equal(singleFa[1].fa, "یک ترجمهٔ کلی برای کل پاراگراف.");
});

test("Phase 1.1: toneCls and onceEnd are single-source utilities without duplication", () => {
  assert.ok(toneCls("great").includes("emerald"));
  assert.ok(toneCls("good").includes("amber"));
  assert.ok(toneCls("try").includes("orange"));

  let calls = 0;
  const fn = onceEnd(() => { calls += 1; });
  fn();
  fn();
  assert.equal(calls, 1);

  const recognizerSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/speaking/use-speech-recognizer.ts"),
    "utf8",
  );
  const roleplayEngineSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/speaking/roleplay/roleplay-engine.ts"),
    "utf8",
  );
  assert.equal(recognizerSrc.includes("export function toneCls"), false);
  assert.equal(recognizerSrc.includes("export function onceEnd"), false);
  assert.equal(roleplayEngineSrc.includes("export function toneCls"), false);
  assert.equal(roleplayEngineSrc.includes("export function onceEnd"), false);
});

test("Phase 1.1: sendToAsr forwards expectedText and maps fallback flag cleanly", async () => {
  const originalFetch = globalThis.fetch;
  const originalFileReader = globalThis.FileReader;
  const capturedBodies: Record<string, unknown>[] = [];

  class MockFileReader {
    result: string | null = null;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    readAsDataURL() {
      this.result = "data:audio/webm;base64,QUJDREVGRw==";
      this.onload?.();
    }
  }

  globalThis.FileReader = MockFileReader as unknown as typeof FileReader;
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    capturedBodies.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
    return new Response(
      JSON.stringify({
        text: "protect nature",
        fallback: "browser-speech",
        message: "تشخیص گفتار از طریق موتور پشتیبان محلی انجام شد.",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;

  try {
    const res = await sendToAsr(
      new Blob(["audio-bytes"], { type: "audio/webm" }),
      undefined,
      { expectedText: "protect nature" },
    );
    assert.equal(res.ok, true);
    assert.equal(res.text, "protect nature");
    assert.equal(res.isFallback, true);
    assert.equal(capturedBodies[0]?.expectedText, "protect nature");
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.FileReader = originalFileReader;
  }
});

test("Phase 1.2: SpeakingStudioPrefs tracks scenarioScores with Math.max and fires pub/sub notifications", () => {
  let prefs = defaultSpeakingStudioPrefs();
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-2", 74);
  assert.equal(prefs.scenarioScores[scenarioScoreKey("roleplay", "conv-2")], 74);
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-2", 62);
  assert.equal(prefs.scenarioScores[scenarioScoreKey("roleplay", "conv-2")], 74);
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-2", 91);
  assert.equal(prefs.scenarioScores[scenarioScoreKey("roleplay", "conv-2")], 91);

  const sanitized = sanitizeSpeakingStudioPrefs({ scenarioScores: { "shadowing:r1": 120 } });
  assert.equal(sanitized.scenarioScores["shadowing:r1"], 100);

  let notified = 0;
  const unsub = subscribeSpeakingStudioPrefs(() => { notified += 1; });
  notifySpeakingStudioPrefs();
  assert.equal(notified, 1);
  unsub();
  notifySpeakingStudioPrefs();
  assert.equal(notified, 1);
});

test("Phase 1 architecture: SpeakingView uses reactive store and all Phase 1 files obey <= 200 line ceiling", () => {
  const speakingViewSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/speaking-view.tsx"),
    "utf8",
  );
  assert.ok(speakingViewSrc.includes("useSpeakingStudioPrefs"));

  const phase1Files = [
    "src/lib/speaking-audio-utils.ts",
    "src/lib/browser-speech-asr.ts",
    "src/lib/asr-client.ts",
    "src/components/book/speaking/use-speaking-recorder.ts",
    "src/components/book/speaking/speaking-prefs.ts",
    "src/components/book/speaking/speaking-prefs-store.ts",
    "src/components/book/speaking/use-speech-recognizer.ts",
    "src/components/book/speaking/roleplay/roleplay-engine.ts",
    "src/components/book/speaking-view.tsx",
    "src/lib/speaking-studio-v2-phase1.test.ts",
  ];
  for (const rel of phase1Files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
