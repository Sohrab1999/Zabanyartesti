import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  detectAAnBeforePluralError,
  detectAAnMismatchError,
  detectConsonantYNotChangedError,
  TEXTBOOK_A_AN_PLURAL_EXAMPLES,
} from "../a-an-plural-rules";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const PROMPTS: readonly RetrievalPromptField[] = [
  {
    id: "g7-4-1-ret-vowel-noun",
    labelFa: "۱. عبارت با an پیش از اسم صدادار",
    placeholderEn: "an orange",
    requiredCues: [],
    targetTense: "g7-4-1-vowel-noun-article",
  },
  {
    id: "g7-4-1-ret-adj-noun",
    labelFa: "۲. عبارت صفت + اسم مفرد",
    placeholderEn: "an old car",
    requiredCues: [],
    targetTense: "g7-4-1-adj-noun-article",
  },
  {
    id: "g7-4-1-ret-y-plural",
    labelFa: "۳. جمع اسم مختوم به صامت + y",
    placeholderEn: "two families",
    requiredCues: [],
    targetTense: "g7-4-1-consonant-y-plural",
  },
];

test("TEXTBOOK_A_AN_PLURAL_EXAMPLES matches page 73 examples of g7-4-1 in src/data/grade-7/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-4-1");
  assert.ok(lesson, "Expected g7-4-1 in src/data/grade-7/grammar.ts");
  const exBlock = lesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  assert.equal(exBlock.items.length, 3);
  assert.deepEqual(TEXTBOOK_A_AN_PLURAL_EXAMPLES, exBlock.items);
});

test("g7-4-1 error detectors catch all 3 error codes without false positives on valid phrases", () => {
  for (const s of ["a apple", "a orange", "a English teacher", "a old car", "an book", "an big apple", "an green umbrella"]) {
    assert.equal(detectAAnMismatchError(s), true, `Expected a/an mismatch on "${s}"`);
  }
  for (const s of ["an apple", "an English teacher", "a big apple", "an old car", "a green umbrella", "a book"]) {
    assert.equal(detectAAnMismatchError(s), false, `Unexpected a/an mismatch on "${s}"`);
  }

  for (const s of ["familys", "familyes", "citys", "babys", "boies", "two familys"]) {
    assert.equal(detectConsonantYNotChangedError(s), true, `Expected y->ies error on "${s}"`);
  }
  for (const s of ["families", "cities", "babies", "boys", "days", "two boys"]) {
    assert.equal(detectConsonantYNotChangedError(s), false, `Unexpected y->ies error on "${s}"`);
  }

  for (const s of ["an apples", "a books", "a families", "an oranges", "a big apples", "an old cars"]) {
    assert.equal(detectAAnBeforePluralError(s), true, `Expected a/an before plural on "${s}"`);
  }
  for (const s of ["an apple", "two families", "a big apple", "an old car", "three cities"]) {
    assert.equal(detectAAnBeforePluralError(s), false, `Unexpected a/an before plural on "${s}"`);
  }
});

test("g7-4-1 3-axis retrieval checker routes through grade-7 dispatcher, validates all axes, and emits zero backticks", () => {
  const passRes = checkRetrievalSubmission(
    {
      "g7-4-1-ret-vowel-noun": "This is an orange.",
      "g7-4-1-ret-adj-noun": "an old car",
      "g7-4-1-ret-y-plural": "There are two families.",
    },
    PROMPTS,
  );
  assert.equal(passRes.length, 3);
  for (const r of passRes) {
    assert.equal(r.isReady, true, `${r.fieldId} should pass`);
    assert.equal(r.checks.length, 3);
    assert.equal(r.checks.every((c) => c.passed), true);
  }

  const altPass = checkRetrievalSubmission(
    {
      "g7-4-1-ret-vowel-noun": "It is an umbrella.",
      "g7-4-1-ret-adj-noun": "a big apple",
      "g7-4-1-ret-y-plural": "Iran has many cities.",
    },
    PROMPTS,
  );
  assert.equal(altPass.every((r) => r.isReady), true);

  const failRes = checkRetrievalSubmission(
    {
      "g7-4-1-ret-vowel-noun": "This is a orange.",
      "g7-4-1-ret-adj-noun": "an big apple",
      "g7-4-1-ret-y-plural": "There are two familys.",
    },
    PROMPTS,
  );
  assert.equal(failRes.every((r) => !r.isReady), true);

  const pluralFail = checkRetrievalSubmission(
    {
      "g7-4-1-ret-vowel-noun": "This is an oranges.",
      "g7-4-1-ret-adj-noun": "a old car",
      "g7-4-1-ret-y-plural": "There is a families.",
    },
    PROMPTS,
  );
  assert.equal(pluralFail.every((r) => !r.isReady), true);

  const emptyRes = checkRetrievalSubmission(
    { "g7-4-1-ret-vowel-noun": "", "g7-4-1-ret-adj-noun": " ", "g7-4-1-ret-y-plural": "" },
    PROMPTS,
  );
  assert.equal(emptyRes.every((r) => !r.isReady), true);

  const serialized = JSON.stringify([passRes, failRes, pluralFail, emptyRes]);
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in retrieval feedback");
});

test("Step 1 g7-4-1 domain files and locked Grade 7 barrels obey strict line caps and pure TS isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/a-an-plural-rules.ts", 145],
    ["src/lib/grammar-practice/retrieval-a-an-plural-rules.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/__tests__/a-an-plural-rules-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
