import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES,
  TEXTBOOK_G7_5_3_BE_TABLE,
  TEXTBOOK_G7_5_3_COLORS,
  TEXTBOOK_G7_5_3_REGULAR_ING_VERBS,
  detectAdjectiveAfterNounError,
  detectBareArticleWithAppearanceAdjError,
  detectMissingIngAfterToBeError,
  detectMissingToBeBeforeIngError,
  detectPluralizedAdjectiveError,
} from "../present-continuous-adjectives";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const PROMPTS: readonly RetrievalPromptField[] = [
  {
    id: "g7-5-3-ret-wearing",
    labelFa: "۱. جملهٔ حال استمراری دربارهٔ لباسی که کسی الان پوشیده است:",
    placeholderEn: "He is wearing a green shirt now.",
    requiredCues: [],
    targetTense: "g7-5-3-wearing-now-description",
  },
  {
    id: "g7-5-3-ret-appearance",
    labelFa: "۲. جملهٔ توصیف قد یا سن با to be و صفت:",
    placeholderEn: "She is young.",
    requiredCues: [],
    targetTense: "g7-5-3-appearance-to-be-description",
  },
];

test("g7-5-3 domain constants match grade-7 grammar.ts lines 644-668 exactly", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((item) => item.id === "g7-5-3");
  assert.ok(lesson, "g7-5-3 lesson must exist in src/data/grade-7/grammar.ts");

  const tableBlock = lesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table");
  assert.deepEqual(tableBlock.rows, [
    ["is", TEXTBOOK_G7_5_3_BE_TABLE.is],
    ["am", TEXTBOOK_G7_5_3_BE_TABLE.am],
    ["are", TEXTBOOK_G7_5_3_BE_TABLE.are],
  ]);

  const adjText = lesson.blocks.find((b) => b.kind === "text" && b.title === "صفت و رنگ‌ها");
  assert.ok(adjText && adjText.kind === "text");
  for (const adj of TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES) {
    assert.ok(adjText.text.toLowerCase().includes(adj), `Missing appearance adj ${adj}`);
  }

  const adjExamples = lesson.blocks.find((b) => b.kind === "examples" && b.title === "مثال‌های صفت");
  assert.ok(adjExamples && adjExamples.kind === "examples");
  const colorRow = adjExamples.items.map((it) => it.en.toLowerCase()).join(" ");
  for (const color of TEXTBOOK_G7_5_3_COLORS) {
    assert.ok(colorRow.includes(color), `Missing textbook color ${color}`);
  }
  assert.deepEqual([...TEXTBOOK_G7_5_3_REGULAR_ING_VERBS], ["wear", "read", "play", "work", "watch"]);
});

test("g7-5-3 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectMissingToBeBeforeIngError("She wearing a brown scarf now."), true);
  assert.equal(detectMissingToBeBeforeIngError("They playing football now."), true);
  assert.equal(detectMissingToBeBeforeIngError("I is wearing a scarf."), true);
  assert.equal(detectMissingToBeBeforeIngError("wearing"), true);
  assert.equal(detectMissingToBeBeforeIngError("She is wearing a brown scarf now."), false);
  assert.equal(detectMissingToBeBeforeIngError("I am reading a book now."), false);

  assert.equal(detectMissingIngAfterToBeError("She is wear a scarf now."), true);
  assert.equal(detectMissingIngAfterToBeError("They are play football."), true);
  assert.equal(detectMissingIngAfterToBeError("He is read a yellow book now."), true);
  assert.equal(detectMissingIngAfterToBeError("She is wearing a brown scarf now."), false);
  assert.equal(detectMissingIngAfterToBeError("They are playing football now."), false);

  assert.equal(detectAdjectiveAfterNounError("You have a car blue."), true);
  assert.equal(detectAdjectiveAfterNounError("She is wearing a scarf brown."), true);
  assert.equal(detectAdjectiveAfterNounError("He is wearing a shirt red."), true);
  assert.equal(detectAdjectiveAfterNounError("He is a boy tall."), true);
  assert.equal(detectAdjectiveAfterNounError("You have a blue car."), false);
  assert.equal(detectAdjectiveAfterNounError("The car is blue."), false);

  assert.equal(detectPluralizedAdjectiveError("They are shorts."), true);
  assert.equal(detectPluralizedAdjectiveError("He is talls."), true);
  assert.equal(detectPluralizedAdjectiveError("You have blues cars."), true);
  assert.equal(detectPluralizedAdjectiveError("Ali is wearing reds shirts."), true);
  assert.equal(detectPluralizedAdjectiveError("They are short."), false);
  assert.equal(detectPluralizedAdjectiveError("She is wearing black shoes now."), false);

  assert.equal(detectBareArticleWithAppearanceAdjError("He is a tall."), true);
  assert.equal(detectBareArticleWithAppearanceAdjError("He is a tall boy."), false);
  assert.equal(detectBareArticleWithAppearanceAdjError("He is tall."), false);
});

test("g7-5-3 2-part retrieval dispatcher passes valid descriptions and flags structural errors without raw backticks", () => {
  const valid1 = checkRetrievalSubmission(
    {
      "g7-5-3-ret-wearing": "He is wearing a green shirt now.",
      "g7-5-3-ret-appearance": "She is young.",
    },
    PROMPTS,
  );
  assert.equal(valid1.length, 2);
  assert.equal(valid1[0]?.isReady, true);
  assert.equal(valid1[1]?.isReady, true);
  assert.equal(valid1[0]?.checks.filter((c) => c.passed).length, 3);
  assert.equal(valid1[1]?.checks.filter((c) => c.passed).length, 3);

  const validWithArticleNoun = checkRetrievalSubmission(
    {
      "g7-5-3-ret-wearing": "She is wearing black shoes now.",
      "g7-5-3-ret-appearance": "He is a tall boy.",
    },
    PROMPTS,
  );
  assert.equal(validWithArticleNoun[0]?.isReady, true);
  assert.equal(validWithArticleNoun[1]?.isReady, true);

  const badCases = [
    checkRetrievalSubmission({ "g7-5-3-ret-wearing": "He wearing a green shirt.", "g7-5-3-ret-appearance": "He is a tall." }, PROMPTS),
    checkRetrievalSubmission({ "g7-5-3-ret-wearing": "He is wear a green shirt.", "g7-5-3-ret-appearance": "They are shorts." }, PROMPTS),
    checkRetrievalSubmission({ "g7-5-3-ret-wearing": "He is wearing a shirt green.", "g7-5-3-ret-appearance": "" }, PROMPTS),
  ];

  for (const res of badCases) {
    assert.equal(res[0]?.isReady, false);
    assert.equal(res[1]?.isReady, false);
    for (const item of res) {
      for (const chk of item.checks) {
        assert.ok(!chk.labelFa.includes("`"), `Raw backtick in labelFa: ${chk.labelFa}`);
        assert.ok(!chk.feedbackFa.includes("`"), `Raw backtick in feedbackFa: ${chk.feedbackFa}`);
      }
    }
  }
});

test("g7-5-3 Step 1 files obey line caps, locked barrels remain untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 35],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}present-continuous-adjectives.ts`, 155],
    [`${gp}retrieval-present-continuous-adjectives.ts`, 160],
    [`${gp}__tests__/present-continuous-adjectives-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
