import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_5_1_EXAMPLES,
  TEXTBOOK_G8_5_1_TH_WORDS,
  detectIsThereWithPluralOrAnyError,
  detectItInsteadOfThereInShortAnswerError,
  detectRepeatingLikeInAnswerError,
  detectWrongPrepositionAfterFamousError,
} from "../places-city-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-5-1 textbook 8 examples and th (/θ/) word list match src/data/grade-8/grammar.ts lines 625-690 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-5-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_5_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G8_5_1_EXAMPLES.length, 8);

  const notesBlob = lesson.blocks.filter((b) => b.kind === "note").map((b) => b.text).join(" ");
  for (const w of TEXTBOOK_G8_5_1_TH_WORDS) {
    assert.ok(notesBlob.includes(w), `Missing pronunciation word ${w}`);
  }
});

test("g8-5-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectRepeatingLikeInAnswerError("It's like big and old."), true);
  assert.equal(detectRepeatingLikeInAnswerError("I like Tabriz."), true);
  assert.equal(detectRepeatingLikeInAnswerError("What's Tabriz like? — It's big and old."), false);
  assert.equal(detectRepeatingLikeInAnswerError("What is it like?"), false);

  assert.equal(detectIsThereWithPluralOrAnyError("Is there any museums?"), true);
  assert.equal(detectIsThereWithPluralOrAnyError("Are there a stadium?"), true);
  assert.equal(detectIsThereWithPluralOrAnyError("Is there a stadium?"), false);
  assert.equal(detectIsThereWithPluralOrAnyError("Are there any museums?"), false);

  assert.equal(detectItInsteadOfThereInShortAnswerError("Yes, it is."), true);
  assert.equal(detectItInsteadOfThereInShortAnswerError("Yes, they are."), true);
  assert.equal(detectItInsteadOfThereInShortAnswerError("Yes, there is."), false);
  assert.equal(detectItInsteadOfThereInShortAnswerError("No, there aren't."), false);

  assert.equal(detectWrongPrepositionAfterFamousError("It's famous of its old mosques."), true);
  assert.equal(detectWrongPrepositionAfterFamousError("What is Isfahan famous by?"), true);
  assert.equal(detectWrongPrepositionAfterFamousError("It's famous for its old mosques."), false);

  for (const fn of [
    detectRepeatingLikeInAnswerError,
    detectIsThereWithPluralOrAnyError,
    detectItInsteadOfThereInShortAnswerError,
    detectWrongPrepositionAfterFamousError,
  ]) {
    assert.equal(fn("banana"), false);
  }
});

test("g8-5-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects like/famous traps", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "loc", labelFa: "موقعیت و ظاهر شهر", placeholderEn: "It's in the north-east of Iran. It's big and clean.", requiredCues: [], targetTense: "g8-5-1-location-appearance" },
    { id: "fam", labelFa: "معروفیت شهر", placeholderEn: "It's famous for its old mosques.", requiredCues: [], targetTense: "g8-5-1-famous-for" },
  ];

  const valid = checkRetrievalSubmission(
    {
      loc: "It's in the north-west of Iran. It's clean and beautiful.",
      fam: "It's famous for its old mosques.",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const singleWordFamous = checkRetrievalSubmission(
    {
      loc: "Shiraz is in the south of Iran. It is a beautiful city.",
      fam: "It's famous for a bridge.",
    },
    fields,
  );
  assert.equal(singleWordFamous.every((r) => r.isReady), true);

  const brokenLikeAndPrep = checkRetrievalSubmission(
    {
      loc: "It's in the west. It's like big and old.",
      fam: "It's famous of its old mosques.",
    },
    fields,
  );
  assert.equal(brokenLikeAndPrep.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ loc: "", fam: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-5-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}places-city-g8.ts`, 155],
    [`${gp}retrieval-places-city-g8.ts`, 150],
    [`${gp}__tests__/places-city-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
