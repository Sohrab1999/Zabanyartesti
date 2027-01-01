import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "../data/types";
import { computeDynamicRecordMs, MAX_DYNAMIC_RECORD_MS, MIN_RECORD_MS, splitParagraphIntoSentences } from "./speaking-audio-utils";
import { isSpeakingPrefsKey, mergeProgressValue, mergeSpeakingPrefsObjects } from "./account-sync-merge";
import {
  defaultSpeakingStudioPrefs, filterSpeakingVocab, getSpeakingPrefsStorageKey,
  isSrsDueWord, notifySpeakingStudioPrefs, recordScenarioCompletion,
  scenarioScoreKey, subscribeSpeakingStudioPrefs,
} from "../components/book/speaking/speaking-prefs";
import { shouldMarkShadowingPracticed } from "../components/book/speaking/shadowing-engine";

function readSrc(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

function walkTsFiles(dirRel: string): string[] {
  const root = path.resolve(process.cwd(), dirRel);
  const out: string[] = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    const rel = path.relative(process.cwd(), full).replace(/\\/g, "/");
    if (entry.isDirectory()) out.push(...walkTsFiles(rel));
    else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

test("Phase 5.1 unit: dynamic recording duration & sentence splitting behave deterministically", () => {
  assert.equal(computeDynamicRecordMs("word"), MIN_RECORD_MS);
  const mid = computeDynamicRecordMs("This is a medium sentence for pronunciation practice.");
  assert.ok(mid > MIN_RECORD_MS && mid < MAX_DYNAMIC_RECORD_MS);
  assert.equal(computeDynamicRecordMs(Array(50).fill("word").join(" ")), MAX_DYNAMIC_RECORD_MS);

  const chunks = splitParagraphIntoSentences(
    "Dr. Reza studies history. He reads old books.",
    "دکتر رضا تاریخ می‌خواند. او کتاب‌های قدیمی مطالعه می‌کند.",
  );
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].en, "Dr. Reza studies history.");
  assert.equal(chunks[1].fa, "او کتاب‌های قدیمی مطالعه می‌کند.");
});

test("Phase 5.1 unit: reactive store pub/sub, scenario completion, and SRS due filter", () => {
  const key = getSpeakingPrefsStorageKey("vision-one");
  assert.equal(key, "visionone:book:vision-one:speaking");
  assert.equal(isSpeakingPrefsKey(key), true);

  let pings = 0;
  const off = subscribeSpeakingStudioPrefs(() => { pings += 1; });
  notifySpeakingStudioPrefs();
  off();
  notifySpeakingStudioPrefs();
  assert.equal(pings, 1);

  let prefs = defaultSpeakingStudioPrefs();
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-1", 72);
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-1", 93);
  prefs = recordScenarioCompletion(prefs, "shadowing", "read-1", 84);
  assert.deepEqual(prefs.completedRoleplays, ["conv-1"]);
  assert.deepEqual(prefs.completedShadowings, ["read-1"]);
  assert.equal(prefs.scenarioScores[scenarioScoreKey("roleplay", "conv-1")], 93);
  assert.equal(prefs.scenarioScores[scenarioScoreKey("shadowing", "read-1")], 84);

  const now = 1_700_000_000_000;
  assert.equal(isSrsDueWord({ dueAt: now - 1000, reps: 1 }, now), true);
  assert.equal(isSrsDueWord({ dueAt: now + 60_000, reps: 2 }, now), false);
  assert.equal(isSrsDueWord({ dueAt: now - 1000, reps: 0 }, now), false);

  const sample: VocabEntry[] = [
    { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
    { word: "planet", meaning: "سیاره", lesson: 1, lessonLabel: "درس ۱" },
  ];
  const due = filterSpeakingVocab(sample, "due", "", {}, new Set(["planet"]));
  assert.deepEqual(due.map((w) => w.word), ["planet"]);
  assert.equal(shouldMarkShadowingPracticed("navigate"), false);
  assert.equal(shouldMarkShadowingPracticed("listen"), true);
});

test("Phase 5.1 unit: cloud sync merge combines SpeakingStudioPrefs with Math.max scores and set union", () => {
  const serverObj = {
    wordScores: { Forest: 70, ocean: 88 },
    completedRoleplays: ["c1", "c2"],
    completedShadowings: ["r1"],
    scenarioScores: { "roleplay:c1": 75, "shadowing:r1": 80 },
    totalPracticedCount: 12,
  };
  const localObj = {
    wordScores: { forest: 92, river: 65 },
    completedRoleplays: ["c2", "c3"],
    completedShadowings: ["r2"],
    scenarioScores: { "roleplay:c1": 60, "roleplay:c3": 90 },
    totalPracticedCount: 15,
  };

  const merged = mergeSpeakingPrefsObjects(serverObj, localObj);
  assert.deepEqual(merged.wordScores, { forest: 92, ocean: 88, river: 65 });
  assert.deepEqual(merged.completedRoleplays, ["c1", "c2", "c3"]);
  assert.deepEqual(merged.completedShadowings, ["r1", "r2"]);
  assert.deepEqual(merged.scenarioScores, { "roleplay:c1": 75, "shadowing:r1": 80, "roleplay:c3": 90 });
  assert.equal(merged.totalPracticedCount, 15);

  const viaProgress = JSON.parse(
    mergeProgressValue("visionone:book:vision-one:speaking", JSON.stringify(serverObj), JSON.stringify(localObj)),
  );
  assert.deepEqual(viaProgress, merged);
});

test("Phase 5.1 integration: Phase 4 educational features & saveAttempt('speaking') are wired across all 3 tabs", () => {
  const sayItSrc = readSrc("src/components/book/speaking/say-it.tsx");
  assert.ok(sayItSrc.includes("current.phonetic"), "Expected IPA phonetic display in SayIt");
  assert.ok(sayItSrc.includes("ClickableEnText"), "Expected ClickableEnText in SayIt");
  assert.ok(sayItSrc.includes("useSayItKeyboardShortcuts"), "Expected keyboard shortcuts in SayIt");

  const useSayItSrc = readSrc("src/components/book/speaking/use-say-it.ts");
  assert.ok(useSayItSrc.includes("useBookContextSentence"), "Expected book sentence context hook");
  assert.ok(useSayItSrc.includes("useDueSrsWords"), "Expected SRS due words hook");
  assert.ok(useSayItSrc.includes('saveAttempt(bookId, "speaking"'), "Expected 5-word batch speaking attempt recording");

  const gridSrc = readSrc("src/components/book/speaking/say-it-word-grid.tsx");
  assert.ok(gridSrc.includes("مرور امروز (SRS)"), "Expected SRS due filter tab");
  assert.ok(gridSrc.includes("تمرین واژگان ضعیف"), "Expected weak words quick-start button");

  const roleplayHook = readSrc("src/components/book/speaking/roleplay/use-roleplay-session.ts");
  assert.ok(roleplayHook.includes('saveAttempt(bookId, "speaking"'), "Expected Roleplay speaking attempt recording");
  assert.ok(roleplayHook.includes("markSpeakingScenarioDone"), "Expected live Roleplay completion persistence");

  const shadowingHook = readSrc("src/components/book/speaking/use-shadowing-session.ts");
  assert.ok(shadowingHook.includes('saveAttempt(bookId, "speaking"'), "Expected Shadowing speaking attempt recording");
  assert.ok(shadowingHook.includes("markSpeakingScenarioDone"), "Expected live Shadowing completion persistence");
});

test("Phase 5.1 architectural audit: ALL Speaking Studio v2 files obey <= 200 lines, >= 11px fonts, and Zero-Pill", () => {
  const speakingFiles = [
    ...walkTsFiles("src/components/book/speaking"),
    "src/components/book/speaking-view.tsx",
    "src/lib/asr-client.ts",
    "src/lib/browser-speech-asr.ts",
    "src/lib/speaking-audio-utils.ts",
    "src/lib/speaking-prefs-merge.ts",
    "src/lib/account-sync-merge.ts",
    "src/lib/speaking-studio-v2-audit.test.ts",
  ];

  const sub11Pattern = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
  for (const rel of speakingFiles) {
    const src = readSrc(rel);
    const lines = src.split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
    if (rel.endsWith(".tsx")) {
      assert.equal(sub11Pattern.test(src), false, `Found sub-11px class in ${rel}`);
      assert.equal(src.includes("@/components/ui/badge"), false, `Found static Badge import in ${rel}`);
    }
  }
});
