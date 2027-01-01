import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const SPEAKING_UI_FILES = [
  "src/components/book/speaking-view.tsx",
  "src/components/book/speaking/pronunciation-feedback-panel.tsx",
  "src/components/book/speaking/say-it.tsx",
  "src/components/book/speaking/say-it-word-grid.tsx",
  "src/components/book/speaking/roleplay/roleplay-pick-role.tsx",
  "src/components/book/speaking/roleplay/roleplay-play-view.tsx",
  "src/components/book/speaking/shadowing-pick-done.tsx",
  "src/components/book/speaking/shadowing-view.tsx",
];

function readSrc(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

test("Phase 2.1: PronunciationFeedbackPanel is atomic (< 160 lines), tab-agnostic, and supports self-playback + tokenDiffs + fallback", () => {
  const rel = "src/components/book/speaking/pronunciation-feedback-panel.tsx";
  const src = readSrc(rel);
  const lineCount = src.split("\n").length;
  assert.ok(lineCount < 160, `Expected ${rel} < 160 lines, got ${lineCount}`);
  assert.ok(src.includes("audioBlobUrl"), "Expected self-audio playback support");
  assert.ok(src.includes("شنیدن صدای خودم"), "Expected self-playback button label");
  assert.ok(src.includes("شنیدن الگو"), "Expected model playback button label");
  assert.ok(src.includes("diffPronunciationTokens"), "Expected word-by-word diff support");
  assert.ok(src.includes("isFallback"), "Expected fallback notice support");
  assert.equal(src.includes("useSayIt"), false, "Must not depend on SayIt internal hook");
  assert.equal(src.includes("useRoleplaySession"), false, "Must not depend on Roleplay internal hook");
  assert.equal(src.includes("useShadowingSession"), false, "Must not depend on Shadowing internal hook");
});

test("Phase 2.2: SpeakingView renders single Zero-Pill live KPI strip and SayIt removes duplicate header/KPI", () => {
  const viewSrc = readSrc("src/components/book/speaking-view.tsx");
  assert.ok(viewSrc.includes("useSpeakingStudioPrefs"));
  assert.ok(viewSrc.includes("·"), "Expected typographic dot separators for Zero-Pill KPI");
  assert.equal(viewSrc.includes("rounded-2xl border bg-card/60 px-4 py-2"), false, "Old boxed KPI capsule should be removed");

  const sayItSrc = readSrc("src/components/book/speaking/say-it.tsx");
  assert.ok(sayItSrc.includes("PronunciationFeedbackPanel"), "SayIt should mount PronunciationFeedbackPanel");
  assert.equal(sayItSrc.includes("امروز:"), false, "Duplicate conflicting 'امروز' KPI strip should be removed from say-it.tsx");
  assert.equal(sayItSrc.includes("<h2"), false, "Duplicate H2 header should be removed from say-it.tsx");

  const roleplayPickSrc = readSrc("src/components/book/speaking/roleplay/roleplay-pick-role.tsx");
  assert.equal(roleplayPickSrc.includes("خطوط زوج"), false, "Programmer jargon 'خطوط زوج' should be removed");
  assert.equal(roleplayPickSrc.includes("bg-amber-500/8"), false, "Redundant amber instruction banner should be removed");

  const shadowingPickSrc = readSrc("src/components/book/speaking/shadowing-pick-done.tsx");
  assert.equal(shadowingPickSrc.includes("bg-amber-500/8"), false, "Redundant amber instruction banner should be removed");
});

test("Phase 2.2: Zero sub-11px Persian micro-typography and Zero static Badge pills across all Speaking UI files", () => {
  const sub11Pattern = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
  for (const rel of SPEAKING_UI_FILES) {
    const src = readSrc(rel);
    assert.equal(
      sub11Pattern.test(src),
      false,
      `Found sub-11px typography class in ${rel}`,
    );
    assert.equal(
      src.includes("@/components/ui/badge"),
      false,
      `Static metadata Badge import should be removed in ${rel} (Zero-Pill discipline)`,
    );
  }
});

test("Phase 2 architecture: all Phase 2 modified and created files obey <= 200 line ceiling", () => {
  const allFiles = [
    ...SPEAKING_UI_FILES,
    "src/components/book/speaking/use-say-it.ts",
    "src/lib/speaking-studio-v2-phase2.test.ts",
  ];
  for (const rel of allFiles) {
    const lines = readSrc(rel).split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
