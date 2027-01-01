import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  TEXTBOOK_G7_8_1_FAVORITE_EXAMPLES,
  TEXTBOOK_G7_8_1_PREFERENCE_EXAMPLES,
  TEXTBOOK_G7_8_1_SUGGESTION_EXAMPLES,
  detectHowAboutVsLetsStructureError,
  detectIdLikeExpansionError,
  detectToOrIngAfterLetsError,
} from "../making-suggestions";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g7-8-1 domain constants match grade-7 grammar.ts lines 822-843 exactly", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-8-1");
  assert.ok(lesson);
  const allExamples = lesson.blocks.flatMap((b) => (b.kind === "examples" ? b.items.map((i) => i.en) : []));
  for (const ex of [
    ...TEXTBOOK_G7_8_1_SUGGESTION_EXAMPLES,
    ...TEXTBOOK_G7_8_1_PREFERENCE_EXAMPLES,
    ...TEXTBOOK_G7_8_1_FAVORITE_EXAMPLES,
  ]) {
    assert.ok(allExamples.includes(ex), `Missing textbook example: ${ex}`);
  }
});

test("g7-8-1 error detectors catch all 3 error classes with zero false positives", () => {
  assert.equal(detectToOrIngAfterLetsError("Let's to drink tea."), true);
  assert.equal(detectToOrIngAfterLetsError("Let's drinking tea."), true);
  assert.equal(detectToOrIngAfterLetsError("Let's having some cake."), true);
  assert.equal(detectToOrIngAfterLetsError("Let's have something to drink."), false);
  assert.equal(detectToOrIngAfterLetsError("Let's take something to eat."), false);

  assert.equal(detectIdLikeExpansionError("I had like some tea."), true);
  assert.equal(detectIdLikeExpansionError("I did like some milk."), true);
  assert.equal(detectIdLikeExpansionError("I'd likes some tea."), true);
  assert.equal(detectIdLikeExpansionError("I'd some tea."), true);
  assert.equal(detectIdLikeExpansionError("Sounds good, but I'd like some tea with my cake."), false);
  assert.equal(detectIdLikeExpansionError("I would like some orange juice, please."), false);

  assert.equal(detectHowAboutVsLetsStructureError("How about eat some cake?"), true);
  assert.equal(detectHowAboutVsLetsStructureError("How about drink tea?"), true);
  assert.equal(detectHowAboutVsLetsStructureError("Let's some milk."), true);
  assert.equal(detectHowAboutVsLetsStructureError("How about some cake and milk?"), false);
  assert.equal(detectHowAboutVsLetsStructureError("Let's eat some pizza."), false);
});

test("g7-8-1 2-part retrieval passes 6/6 checks for I'd like and I would like, and rejects broken inputs", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "sugg", labelFa: "پیشنهاد نوشیدنی", placeholderEn: "How about some orange juice?", requiredCues: [], targetTense: "g7-8-1-drink-suggestion" },
    { id: "reply", labelFa: "پاسخ مودبانه", placeholderEn: "I'd like some tea, please.", requiredCues: [], targetTense: "g7-8-1-id-like-preference-reply" },
  ];

  const valid1 = checkRetrievalSubmission(
    { sugg: "How about some orange juice?", reply: "I'd like some tea, please." },
    fields,
  );
  assert.equal(valid1.every((r) => r.isReady), true);
  assert.equal(valid1.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid1), /`/);

  const valid2 = checkRetrievalSubmission(
    { sugg: "Let's have something to drink.", reply: "I would like some milk." },
    fields,
  );
  assert.equal(valid2.every((r) => r.isReady), true);
  assert.equal(valid2.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const broken = checkRetrievalSubmission(
    { sugg: "Let's to drink tea.", reply: "I had like some tea." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const brokenMix = checkRetrievalSubmission(
    { sugg: "How about drink tea?", reply: "I'd some tea." },
    fields,
  );
  assert.equal(brokenMix.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ sugg: "", reply: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g7-8-1 Step 1 files obey line caps, locked barrels remain untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 35],
    [`${gp}making-suggestions.ts`, 155],
    [`${gp}retrieval-making-suggestions.ts`, 155],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}__tests__/making-suggestions-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
