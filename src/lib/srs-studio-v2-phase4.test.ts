import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { sanitizeFlashcardPrefs } from "@/components/book/flashcard/flashcard-prefs";
import { isEditableTarget } from "@/components/book/flashcard/srs-session-engine";
import { evaluateFlashcardSpelling, levenshteinDistance } from "@/components/book/flashcard/srs-spelling-check";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("Phase 4.1 unit: evaluateFlashcardSpelling covers exact, close, wrong, normalization, and slash variants", () => {
  assert.equal(levenshteinDistance("nature", "nature"), 0);
  assert.equal(levenshteinDistance("natuer", "nature"), 2);

  // Exact match ignoring case, extra spaces, and POS annotations via cleanHeadword
  const exact = evaluateFlashcardSpelling("  GET   up ", "get up (v.)");
  assert.equal(exact.status, "exact");
  assert.equal(exact.suggestedGrade, 2);
  assert.equal(exact.similarity, 100);
  assert.equal(exact.distance, 0);

  // Slash variants (e.g. British/American)
  const variant = evaluateFlashcardSpelling("colour", "color / colour");
  assert.equal(variant.status, "exact");
  assert.equal(variant.suggestedGrade, 2);

  // Close typo -> suggestedGrade 1 ("سخت")
  const close = evaluateFlashcardSpelling("enviroment", "environment");
  assert.equal(close.status, "close");
  assert.equal(close.suggestedGrade, 1);
  assert.ok(close.similarity >= 70);

  // Wrong answer -> suggestedGrade 0 ("نمی‌دونم")
  const wrong = evaluateFlashcardSpelling("banana", "environment");
  assert.equal(wrong.status, "wrong");
  assert.equal(wrong.suggestedGrade, 0);

  // Empty answer -> wrong / 0%
  const empty = evaluateFlashcardSpelling("   ", "forest");
  assert.equal(empty.status, "wrong");
  assert.equal(empty.suggestedGrade, 0);
  assert.equal(empty.similarity, 0);
});

test("Phase 4.1 unit: flashcard-prefs persists typingInReverse (default false) and keyboard guard protects inputs", () => {
  assert.equal(sanitizeFlashcardPrefs(null).typingInReverse, false);
  assert.equal(sanitizeFlashcardPrefs({ typingInReverse: "yes" }).typingInReverse, false);
  assert.equal(sanitizeFlashcardPrefs({ typingInReverse: true, cardDirection: "fa-en" }).typingInReverse, true);

  assert.equal(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget), true);
  assert.equal(isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget), true);
  assert.equal(isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget), false);
});

test("Phase 4.1 UI wiring: typing prompt only active on fa-en + typingInReverse, marks suggestedGrade in GradeBar", () => {
  const card = read("src/components/book/flashcard/unified-srs-card.tsx");
  const prompt = read("src/components/book/flashcard/flashcard-typing-prompt.tsx");
  const gradeBar = read("src/components/book/flashcard/flashcard-grade-bar.tsx");
  const controls = read("src/components/book/flashcard/card-direction-controls.tsx");

  assert.match(card, /showTypingPrompt = isReverse && typingInReverse/, "UnifiedSrsCard gates typing prompt to fa-en + typingInReverse");
  assert.match(card, /<FlashcardTypingPrompt\b/, "UnifiedSrsCard renders FlashcardTypingPrompt");
  assert.match(card, /suggestedGrade=\{spellingEval\?\.suggestedGrade \?\? null\}/, "UnifiedSrsCard forwards suggestedGrade to FlashcardGradeBar");

  assert.match(prompt, /onSubmit=/, "FlashcardTypingPrompt submits on Enter via form");
  assert.match(prompt, /dir="ltr"/, "FlashcardTypingPrompt uses LTR input for English spelling");
  assert.match(gradeBar, /پیشنهادی/, "FlashcardGradeBar renders subtle 'پیشنهادی' text marker");
  assert.match(controls, /cardDirection === "fa-en"/, "CardDirectionControls only shows spelling toggle in fa-en mode");
});

test("Phase 4.1 architecture: <=200 lines, zero static Badge, and zero sub-11px typography", () => {
  const files = [
    "src/components/book/flashcard/srs-spelling-check.ts",
    "src/components/book/flashcard/flashcard-typing-prompt.tsx",
    "src/components/book/flashcard/card-direction-controls.tsx",
    "src/components/book/flashcard/flashcard-prefs.ts",
    "src/components/book/flashcard/flashcard-grade-bar.tsx",
    "src/components/book/flashcard/unified-srs-card.tsx",
    "src/components/book/flashcard/flashcard-play.tsx",
    "src/components/book/flashcard/flashcard-setup.tsx",
    "src/components/book/review/review-play-done-view.tsx",
    "src/components/book/review/review-setup-view.tsx",
    "src/components/book/flashcard-view.tsx",
    "src/components/book/review-view.tsx",
  ];
  const issues: string[] = [];
  for (const rel of files) {
    const src = read(rel);
    const lines = src.split("\n").length;
    if (lines > 200) issues.push(`${rel}: ${lines} lines (>200)`);
    if (/@\/components\/ui\/badge/.test(src)) issues.push(`${rel}: static Badge import`);
    const sub11 = src.match(/text-\[(?:8|9|10)(?:\.\d+)?px\]/g);
    if (sub11) issues.push(`${rel}: sub-11px ${sub11.join(",")}`);
  }
  assert.deepEqual(issues, [], `Phase 4 architecture violations:\n${issues.join("\n")}`);
});
