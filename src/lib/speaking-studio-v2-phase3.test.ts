import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { Reading } from "@/data/types";
import {
  buildShadowingUnits,
  computeShadowingAverage,
  shouldMarkShadowingPracticed,
} from "../components/book/speaking/shadowing-engine";

function readSrc(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

const SAMPLE_READING: Reading = {
  id: "r-test-1",
  lesson: 1,
  source: "Reading",
  title: "Morning Routine",
  titleFa: "برنامه صبحگاهی",
  paragraphs: [
    {
      en: "Mr. Ali wakes up early. He drinks warm tea. Then he walks to school.",
      fa: "آقای علی زود بیدار می‌شود. او چای گرم می‌نوشد. سپس پیاده به مدرسه می‌رود.",
    },
    {
      en: "He loves reading books in the library.",
      fa: "او خواندن کتاب در کتابخانه را دوست دارد.",
    },
  ],
};

test("Phase 3.2 engine: buildShadowingUnits splits sentences accurately and supports paragraph mode", () => {
  const sentences = buildShadowingUnits(SAMPLE_READING, "sentence");
  assert.equal(sentences.length, 4);
  assert.equal(sentences[0].en, "Mr. Ali wakes up early.");
  assert.equal(sentences[0].fa, "آقای علی زود بیدار می‌شود.");
  assert.equal(sentences[3].en, "He loves reading books in the library.");

  const paragraphs = buildShadowingUnits(SAMPLE_READING, "paragraph");
  assert.equal(paragraphs.length, 2);
  assert.equal(paragraphs[0].en, SAMPLE_READING.paragraphs[0].en);
  assert.equal(buildShadowingUnits(null, "sentence").length, 0);
});

test("Phase 3.2 engine: computeShadowingAverage and shouldMarkShadowingPracticed enforce genuine practice", () => {
  assert.equal(computeShadowingAverage({}), null);
  assert.equal(computeShadowingAverage({ 0: 80, 1: 90, 2: undefined }), 85);

  assert.equal(shouldMarkShadowingPracticed("listen"), true);
  assert.equal(shouldMarkShadowingPracticed("record"), true);
  assert.equal(shouldMarkShadowingPracticed("type"), true);
  assert.equal(shouldMarkShadowingPracticed("navigate"), false);
});

test("Phase 3.1 Roleplay: uses useSpeakingRecorder, supports retryCurrentLine, PronunciationFeedbackPanel, and completion persistence", () => {
  const hookSrc = readSrc("src/components/book/speaking/roleplay/use-roleplay-session.ts");
  assert.ok(hookSrc.includes("useSpeakingRecorder"), "Expected useSpeakingRecorder in use-roleplay-session");
  assert.ok(hookSrc.includes("retryCurrentLine"), "Expected retryCurrentLine action");
  assert.ok(hookSrc.includes('markSpeakingScenarioDone(bookId, "roleplay"'), "Expected scenario completion persistence");

  const playSrc = readSrc("src/components/book/speaking/roleplay/roleplay-play-view.tsx");
  assert.ok(playSrc.includes("PronunciationFeedbackPanel"), "RoleplayPlayView should mount PronunciationFeedbackPanel");
  assert.ok(playSrc.includes("دوباره بگو"), "Expected retry button label in RoleplayPlayView");
  assert.ok(playSrc.includes("شروع ضبط جمله"), "Expected clear recording CTA label");
  assert.equal(playSrc.includes("بگو ببینم"), false, "Legacy colloquial button label should not exist");

  const pickSrc = readSrc("src/components/book/speaking/roleplay/roleplay-pick-role.tsx");
  assert.ok(pickSrc.includes("تمرین‌شده"), "RoleplayPickView should display practiced checkmark");
  assert.ok(pickSrc.includes("بهترین دقت"), "RoleplayPickView should display best accuracy score");
});

test("Phase 3.2 Shadowing: supports sentence/paragraph toggle, typing mode, PronunciationFeedbackPanel, genuine practiced, and completion persistence", () => {
  const hookSrc = readSrc("src/components/book/speaking/use-shadowing-session.ts");
  assert.ok(hookSrc.includes("useSpeakingRecorder"), "Expected useSpeakingRecorder in use-shadowing-session");
  assert.ok(hookSrc.includes("buildShadowingUnits"), "Expected buildShadowingUnits in use-shadowing-session");
  assert.ok(hookSrc.includes("submitTyped"), "Expected optional quiet-mode typing in use-shadowing-session");
  assert.ok(hookSrc.includes('markSpeakingScenarioDone(bookId, "shadowing"'), "Expected shadowing completion persistence");

  const goToBlock = hookSrc.slice(hookSrc.indexOf("const goToLine"), hookSrc.indexOf("const goToLine") + 450);
  assert.equal(goToBlock.includes("markLinePracticed"), false, "goToLine must NOT fabricate practiced state on navigation");

  const finishNowLine = hookSrc.slice(hookSrc.indexOf("const finishNow"), hookSrc.indexOf("const finishNow") + 120);
  assert.equal(finishNowLine.includes("markLinePracticed"), false, "finishNow must NOT fabricate practiced state");

  const viewSrc = readSrc("src/components/book/speaking/shadowing-view.tsx");
  assert.ok(viewSrc.includes("جمله‌به‌جمله (پیشنهادی)"), "Expected sentence mode switch");
  assert.ok(viewSrc.includes("پاراگراف کامل"), "Expected paragraph mode switch");

  const cardSrc = readSrc("src/components/book/speaking/shadowing-unit-card.tsx");
  assert.ok(cardSrc.includes("PronunciationFeedbackPanel"), "ShadowingUnitCard should mount PronunciationFeedbackPanel");
  assert.ok(cardSrc.includes("به‌جای گفتن، تایپ کن"), "Expected optional typing toggle");

  const pickSrc = readSrc("src/components/book/speaking/shadowing-pick-done.tsx");
  assert.ok(pickSrc.includes("تمرین‌شده"), "ShadowingPickView should display practiced checkmark");
});

test("Phase 3 architecture & Design Hygiene: <= 200 lines, zero sub-11px fonts, zero static Badge imports", () => {
  const phase3Files = [
    "src/components/book/speaking/roleplay/roleplay-engine.ts",
    "src/components/book/speaking/roleplay/use-roleplay-session.ts",
    "src/components/book/speaking/roleplay-view.tsx",
    "src/components/book/speaking/roleplay/roleplay-pick-role.tsx",
    "src/components/book/speaking/roleplay/roleplay-play-view.tsx",
    "src/components/book/speaking/shadowing-engine.ts",
    "src/components/book/speaking/use-shadowing-session.ts",
    "src/components/book/speaking/shadowing-unit-card.tsx",
    "src/components/book/speaking/shadowing-view.tsx",
    "src/components/book/speaking/shadowing-pick-done.tsx",
    "src/lib/speaking-studio-v2-phase3.test.ts",
  ];
  const sub11Pattern = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
  for (const rel of phase3Files) {
    const src = readSrc(rel);
    const lines = src.split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
    if (rel.endsWith(".tsx")) {
      assert.equal(sub11Pattern.test(src), false, `Sub-11px class found in ${rel}`);
      assert.equal(src.includes("@/components/ui/badge"), false, `Static Badge import found in ${rel}`);
    }
  }
});
