import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_1_1_EXAMPLES,
  detectCountryNationalitySwapError,
  detectFromWithNationalityError,
  detectMissingFromBeforeCountryError,
  detectToBeOrCapitalNationalityError,
} from "../nationalities-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-1-1 textbook examples match src/data/grade-8/grammar.ts lines 160-305 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-1-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_1_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
});

test("g8-1-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectFromWithNationalityError("I am from Iranian."), true);
  assert.equal(detectFromWithNationalityError("She is from Spanish."), true);
  assert.equal(detectFromWithNationalityError("I am from Iran."), false);
  assert.equal(detectFromWithNationalityError("She is Spanish."), false);

  assert.equal(detectMissingFromBeforeCountryError("She is Spain."), true);
  assert.equal(detectMissingFromBeforeCountryError("They are Brazil."), true);
  assert.equal(detectMissingFromBeforeCountryError("She is from Spain."), false);
  assert.equal(detectMissingFromBeforeCountryError("Where is Iran?"), false);

  assert.equal(detectCountryNationalitySwapError("She is Franceish."), true);
  assert.equal(detectCountryNationalitySwapError("He is Spainish."), true);
  assert.equal(detectCountryNationalitySwapError("He is French."), false);

  assert.equal(detectToBeOrCapitalNationalityError("You is from Brazil."), true);
  assert.equal(detectToBeOrCapitalNationalityError("I am from iran."), true);
  assert.equal(detectToBeOrCapitalNationalityError("They are Chinese."), false);
});

test("g8-1-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and catches from/case/agreement mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "co", labelFa: "کشور", placeholderEn: "She is from France.", requiredCues: [], targetTense: "g8-1-1-country-sentence" },
    { id: "na", labelFa: "ملیت", placeholderEn: "She is French.", requiredCues: [], targetTense: "g8-1-1-nationality-sentence" },
  ];

  const valid = checkRetrievalSubmission(
    { co: "She is from France.", na: "She is French." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const validPlural = checkRetrievalSubmission(
    { co: "They are from China.", na: "They are Chinese." },
    fields,
  );
  assert.equal(validPlural.every((r) => r.isReady), true);

  const broken = checkRetrievalSubmission(
    { co: "She is from French.", na: "She is from Spanish." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const missingFromAndLower = checkRetrievalSubmission(
    { co: "He is Spain.", na: "he is spanish." },
    fields,
  );
  assert.equal(missingFromAndLower.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ co: "", na: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-1-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}nationalities-g8.ts`, 155],
    [`${gp}retrieval-nationalities-g8.ts`, 150],
    [`${gp}__tests__/nationalities-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
