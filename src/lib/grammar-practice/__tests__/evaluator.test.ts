import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { evaluatePracticeAnswer, findErrorRuleByCode } from "../evaluator";
import {
  isLikelySpellingMistake,
  levenshteinDistance,
  normalizePracticeInput,
} from "../normalizer";
import type { GrammarErrorRule, PracticeItem } from "../types";

const SAMPLE_RULES: readonly GrammarErrorRule[] = [
  {
    code: "r1-missing-third-person-s",
    titleFa: "حذف s سوم شخص مفرد",
    signalFa: "فاعل مفرد با فعل بدون s",
    hints: {
      hint1Fa: "فاعل جمله سوم شخص مفرد است.",
      hint2Fa: "به انتهای فعل -s یا -es اضافه کن.",
      finalAnswerFa: "plays",
      ruleSummaryFa: "در حال ساده برای he/she/it به فعل s/es اضافه می‌شود.",
    },
  },
  {
    code: "r1-double-inflection-with-does",
    titleFa: "صرف مضاعف بعد از does/doesn't",
    signalFa: "هم‌نشینی does/doesn't با فعل s-دار",
    pattern: /\b(?:does|doesn't|does not)\b.*\b[a-z]{3,}s\b/i,
    hints: {
      hint1Fa: "بعد از does/doesn't فعل چه شکلی می‌گیرد؟",
      hint2Fa: "پسوند s را از انتهای فعل اصلی بردار.",
      finalAnswerFa: "doesn't drink",
      ruleSummaryFa: "بعد از do/does همیشه شکل سادهٔ فعل می‌آید.",
    },
  },
];

const FILL_ITEM: PracticeItem = {
  id: "test-fill-1",
  difficulty: "medium",
  format: "fill-blank",
  origin: "supplementary",
  promptEn: "She ________ (not / drink) coffee on Fridays.",
  acceptedAnswers: ["doesn't drink", "does not drink"],
  itemErrorRules: [
    { errorCode: "r1-double-inflection-with-does", exactWrong: ["doesn't drinks", "does not drinks"] },
    { errorCode: "r1-missing-third-person-s", exactWrong: ["don't drink", "do not drink"] },
    { errorCode: "r1-tense-confusion", exactWrong: ["isn't drinking", "is not drinking"] },
  ],
  correctReasonFa: "برای عادت روزهای جمعه از حال ساده با doesn't + V1 استفاده می‌کنیم.",
  fullSentenceEn: "She doesn't drink coffee on Fridays.",
};

const THIRD_PERSON_ITEM: PracticeItem = {
  id: "test-fill-2",
  difficulty: "easy",
  format: "fill-blank",
  origin: "textbook",
  promptEn: "He ________ (play) football in the park each day.",
  acceptedAnswers: ["plays"],
  itemErrorRules: [
    { errorCode: "r1-missing-third-person-s", exactWrong: ["play"] },
    { errorCode: "r1-tense-confusion", exactWrong: ["is playing"] },
  ],
  correctReasonFa: "قید each day نشانهٔ عادت است و برای he فعل s می‌گیرد.",
  fullSentenceEn: "He plays football in the park each day.",
};

const MCQ_ITEM: PracticeItem = {
  id: "test-mcq-1",
  difficulty: "easy",
  format: "mcq",
  origin: "textbook",
  promptEn: "They ________ dinner right now.",
  options: ["are eating", "eat", "eating", "is eating"],
  acceptedAnswers: ["are eating"],
  optionErrorMap: {
    1: "r1-tense-confusion",
    2: "r1-missing-be-in-continuous",
    3: "r1-wrong-be-agreement",
  },
  correctReasonFa: "عبارت right now نشانهٔ حال استمراری است و برای They از are eating استفاده می‌کنیم.",
  fullSentenceEn: "They are eating dinner right now.",
};

const ORDER_ITEM: PracticeItem = {
  id: "test-order-1",
  difficulty: "hard",
  format: "word-order",
  origin: "supplementary",
  promptEn: "مرتب کن: is / always / on time / Sara / .",
  wordBank: ["is", "always", "on time", "Sara", "."],
  acceptedAnswers: ["Sara is always on time."],
  itemErrorRules: [
    { errorCode: "r1-freq-adverb-order", exactWrong: ["Sara always is on time."] },
  ],
  correctReasonFa: "قید تکرار always بعد از فعل to be (is) قرار می‌گیرد.",
  fullSentenceEn: "Sara is always on time.",
};

test("normalizer handles whitespace, case, smart apostrophes, and trailing punctuation", () => {
  assert.equal(normalizePracticeInput("  Doesn’t   Drink.  ", "fill-blank"), "doesn't drink");
  assert.equal(normalizePracticeInput("Sara is always on time .", "word-order"), "sara is always on time");
  assert.equal(levenshteinDistance("plays", "playz"), 1);
  assert.equal(isLikelySpellingMistake("eeting", ["eating"]).matched, true);
  assert.equal(isLikelySpellingMistake("eating", ["are eating"]).matched, false);
});

test("evaluator accepts equivalent full and contracted forms with typography variations", () => {
  const r1 = evaluatePracticeAnswer({ item: FILL_ITEM, rawInput: "DOESN’T  drink." });
  const r2 = evaluatePracticeAnswer({ item: FILL_ITEM, rawInput: "does not drink" });
  assert.equal(r1.status, "correct");
  assert.equal(r1.matchedAnswer, "doesn't drink");
  assert.equal(r2.status, "correct");
  assert.equal(r2.matchedAnswer, "does not drink");
});

test("evaluator prioritizes grammar errors over Levenshtein spelling distance (play vs plays, eats vs eat)", () => {
  const missingS = evaluatePracticeAnswer({
    item: THIRD_PERSON_ITEM,
    rawInput: "play",
    topicErrorRules: SAMPLE_RULES,
  });
  assert.equal(missingS.status, "grammar-error");
  assert.equal(missingS.errorCode, "r1-missing-third-person-s");

  const doubleInflection = evaluatePracticeAnswer({
    item: FILL_ITEM,
    rawInput: "doesn't drinks",
    topicErrorRules: SAMPLE_RULES,
  });
  assert.equal(doubleInflection.status, "grammar-error");
  assert.equal(doubleInflection.errorCode, "r1-double-inflection-with-does");

  const genuineTypo = evaluatePracticeAnswer({
    item: THIRD_PERSON_ITEM,
    rawInput: "playz",
    topicErrorRules: SAMPLE_RULES,
  });
  assert.equal(genuineTypo.status, "spelling-mistake");
  assert.equal(genuineTypo.matchedAnswer, "plays");
  assert.equal(genuineTypo.distance, 1);
});

test("evaluator handles MCQ optionErrorMap, word-order rules, and safe ambiguous fallback", () => {
  const mcqWrong = evaluatePracticeAnswer({ item: MCQ_ITEM, rawInput: "", selectedOptionIndex: 2 });
  assert.equal(mcqWrong.status, "grammar-error");
  assert.equal(mcqWrong.errorCode, "r1-missing-be-in-continuous");

  const orderRight = evaluatePracticeAnswer({ item: ORDER_ITEM, rawInput: "Sara is always on time ." });
  assert.equal(orderRight.status, "correct");

  const orderWrong = evaluatePracticeAnswer({ item: ORDER_ITEM, rawInput: "Sara always is on time." });
  assert.equal(orderWrong.status, "grammar-error");
  assert.equal(orderWrong.errorCode, "r1-freq-adverb-order");

  const ambiguous = evaluatePracticeAnswer({ item: FILL_ITEM, rawInput: "banana yesterday" });
  assert.equal(ambiguous.status, "ambiguous");
  assert.equal(ambiguous.errorCode, undefined);
  assert.equal(findErrorRuleByCode(SAMPLE_RULES, "r1-missing-third-person-s")?.code, "r1-missing-third-person-s");
});

test("Step 1 grammar-practice core files strictly obey <= 190 raw lines ceiling and have no React/DOM imports", () => {
  const coreFiles = [
    "src/lib/grammar-practice/types.ts",
    "src/lib/grammar-practice/normalizer.ts",
    "src/lib/grammar-practice/evaluator.ts",
  ];
  const allFiles = [...coreFiles, "src/lib/grammar-practice/__tests__/evaluator.test.ts"];

  for (const rel of allFiles) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= 190, `${rel} has ${lines} lines (exceeds 190 ceiling)`);
  }
  for (const rel of coreFiles) {
    const raw = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.equal(/\bfrom\s+["']react["']/.test(codeOnly), false, `${rel} must not import react`);
    assert.equal(/\b(window|document|localStorage)\b/.test(codeOnly), false, `${rel} must not use DOM APIs`);
  }
});
