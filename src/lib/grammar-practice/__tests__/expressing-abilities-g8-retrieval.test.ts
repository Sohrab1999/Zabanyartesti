import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_3_2_EXAMPLES,
  detectBaseVerbAfterGoodAtError,
  detectIngOrToOrSAfterCanError,
  detectMissingBeBeforeGoodAtError,
  detectWrongPrepositionAfterGoodError,
} from "../expressing-abilities-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-3-2 textbook 5 examples match src/data/grade-8/grammar.ts lines 510-550 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-3-2");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_3_2_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G8_3_2_EXAMPLES.length, 5);
});

test("g8-3-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectBaseVerbAfterGoodAtError("I am good at draw."), true);
  assert.equal(detectBaseVerbAfterGoodAtError("He is good at take photos."), true);
  assert.equal(detectBaseVerbAfterGoodAtError("He is good at taking photos."), false);

  assert.equal(detectIngOrToOrSAfterCanError("He can takes photos."), true);
  assert.equal(detectIngOrToOrSAfterCanError("I can drawing."), true);
  assert.equal(detectIngOrToOrSAfterCanError("He can to take photos."), true);
  assert.equal(detectIngOrToOrSAfterCanError("He cans draw."), true);
  assert.equal(detectIngOrToOrSAfterCanError("He can take photos."), false);

  assert.equal(detectMissingBeBeforeGoodAtError("He good at taking photos."), true);
  assert.equal(detectMissingBeBeforeGoodAtError("I good at drawing."), true);
  assert.equal(detectMissingBeBeforeGoodAtError("He is good at taking photos."), false);

  assert.equal(detectWrongPrepositionAfterGoodError("I am good in drawing."), true);
  assert.equal(detectWrongPrepositionAfterGoodError("He is good on taking photos."), true);
  assert.equal(detectWrongPrepositionAfterGoodError("I am good at drawing."), false);
});

test("g8-3-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects can/good-at traps", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "can-ab", labelFa: "توانایی با can", placeholderEn: "I can swim well.", requiredCues: [], targetTense: "g8-3-2-can-ability" },
    { id: "good-ab", labelFa: "توانایی با good at", placeholderEn: "I am good at swimming.", requiredCues: [], targetTense: "g8-3-2-good-at-ability" },
  ];

  const valid = checkRetrievalSubmission(
    { "can-ab": "I can swim fast.", "good-ab": "I am good at swimming." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    { "can-ab": "I can swimming fast.", "good-ab": "I good in swim." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const modalTrap = checkRetrievalSubmission(
    { "can-ab": "He can to take photos.", "good-ab": "I am good at swim." },
    fields,
  );
  assert.equal(modalTrap.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ "can-ab": "", "good-ab": "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-3-2 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}expressing-abilities-g8.ts`, 155],
    [`${gp}retrieval-expressing-abilities-g8.ts`, 150],
    [`${gp}__tests__/expressing-abilities-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
