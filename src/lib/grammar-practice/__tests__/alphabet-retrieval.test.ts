import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  ENGLISH_VOWELS,
  PROPER_NOUN_LEXICON,
  detectLowercaseProperNoun,
  detectMissingCapitalStart,
  detectValidAlphabetRetrievalSentence,
} from "../alphabet-capitalization";
import { evaluatePracticeAnswer } from "../evaluator";
import { isLikelySpellingMistake, normalizePracticeInput } from "../normalizer";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { PracticeItem, RetrievalPromptField } from "../types";

const FIX_FIELD: RetrievalPromptField = {
  id: "g7-0-1-ret-fix",
  labelFa: "اصلاح جملهٔ بازیابی",
  placeholderEn: "Sara was born in Mehr in Mashhad.",
  requiredCues: [],
  targetTense: "g7-0-1-fix-proper-sentence",
};

const OWN_FIELD: RetrievalPromptField = {
  id: "g7-0-1-ret-own",
  labelFa: "جملهٔ کوتاه با اسم خاص",
  placeholderEn: "My name is Ali from Iran.",
  requiredCues: [],
  targetTense: "g7-0-1-capital-sentence",
};

test("caseSensitive mode in normalizer & evaluator catches capitalization errors without breaking default mode", () => {
  assert.equal(normalizePracticeInput("Iran", "fill-blank", true), "Iran");
  assert.equal(normalizePracticeInput("iran", "fill-blank", true), "iran");
  assert.equal(normalizePracticeInput("Iran", "fill-blank"), "iran");

  // Case-only difference must NOT be misclassified as spelling-mistake in caseSensitive mode
  assert.equal(isLikelySpellingMistake("iran", ["Iran"], "fill-blank", true).matched, false);
  // Real typo in caseSensitive mode still triggers spelling-mistake
  assert.equal(isLikelySpellingMistake("Shiraaz", ["Shiraz"], "fill-blank", true).matched, true);

  const mcqItem: PracticeItem = {
    id: "t-cs-mcq",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "I live in ___.",
    options: ["Iran", "iran"],
    acceptedAnswers: ["Iran"],
    optionErrorMap: { 1: "g7-0-1-lowercase-proper-noun" },
    correctReasonFa: "نام کشور با حرف بزرگ",
    fullSentenceEn: "I live in Iran.",
  };

  assert.equal(evaluatePracticeAnswer({ item: mcqItem, rawInput: "Iran", selectedOptionIndex: 0 }).status, "correct");
  const wrongMcq = evaluatePracticeAnswer({ item: mcqItem, rawInput: "iran", selectedOptionIndex: 1 });
  assert.equal(wrongMcq.status, "grammar-error");
  assert.equal(wrongMcq.errorCode, "g7-0-1-lowercase-proper-noun");

  const fillItem: PracticeItem = {
    id: "t-cs-fill",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "___ are you?",
    acceptedAnswers: ["How"],
    itemErrorRules: [{ errorCode: "g7-0-1-missing-capital-start", exactWrong: ["how"] }],
    correctReasonFa: "حرف اول جمله بزرگ است",
    fullSentenceEn: "How are you?",
  };
  assert.equal(evaluatePracticeAnswer({ item: fillItem, rawInput: "How" }).status, "correct");
  const wrongFill = evaluatePracticeAnswer({ item: fillItem, rawInput: "how" });
  assert.equal(wrongFill.status, "grammar-error");
  assert.equal(wrongFill.errorCode, "g7-0-1-missing-capital-start");

  // Default caseSensitive: false remains backward-compatible
  const defaultItem: PracticeItem = { ...fillItem, id: "t-ci-fill", caseSensitive: undefined };
  assert.equal(evaluatePracticeAnswer({ item: defaultItem, rawInput: "how" }).status, "correct");
});

test("alphabet-capitalization analyzer detects vowels, missing capital start, and lowercase proper nouns", () => {
  assert.deepEqual([...ENGLISH_VOWELS], ["a", "e", "i", "o", "u"]);
  assert.ok(PROPER_NOUN_LEXICON.some((e) => e.canonical === "Khorasan" && e.category === "place"));
  assert.ok(PROPER_NOUN_LEXICON.some((e) => e.canonical === "Mehr" && e.category === "month"));

  assert.equal(detectMissingCapitalStart("how are you?"), true);
  assert.equal(detectMissingCapitalStart("How are you?"), false);

  const hits = detectLowercaseProperNoun("sara was born in mehr in mashhad.");
  assert.deepEqual(hits.map((h) => h.canonical), ["Sara", "Mehr", "Mashhad"]);
  assert.deepEqual(detectLowercaseProperNoun("Sara was born in Mehr in Mashhad."), []);

  assert.equal(detectValidAlphabetRetrievalSentence("Sara was born in Mehr in Mashhad.", "g7-0-1-fix-proper-sentence"), true);
  assert.equal(detectValidAlphabetRetrievalSentence("Sara was born in mehr in Mashhad.", "g7-0-1-fix-proper-sentence"), false);
  assert.equal(detectValidAlphabetRetrievalSentence("My name is Ali from Iran.", "g7-0-1-capital-sentence"), true);
  assert.equal(detectValidAlphabetRetrievalSentence("my name is ali from iran.", "g7-0-1-capital-sentence"), false);
});

test("retrieval-alphabet checks both g7-0-1 axes via retrieval-dispatch and preserves prior grades", () => {
  const okFix = checkRetrievalSentence("Sara was born in Mehr in Mashhad.", FIX_FIELD);
  assert.equal(okFix.isReady, true);
  assert.equal(okFix.checks.length, 3);

  const badFix1 = checkRetrievalSentence("sara was born in mehr in mashhad.", FIX_FIELD);
  assert.equal(badFix1.isReady, false);
  assert.equal(badFix1.checks[0]?.passed, false);
  assert.equal(badFix1.checks[1]?.passed, false);

  const badFix2 = checkRetrievalSentence("Sara was born in mehr in Mashhad.", FIX_FIELD);
  assert.equal(badFix2.isReady, false);
  assert.equal(badFix2.checks[0]?.passed, true);
  assert.equal(badFix2.checks[1]?.passed, false);

  const okOwn = checkRetrievalSentence("My name is Ali from Iran.", OWN_FIELD);
  assert.equal(okOwn.isReady, true);

  const badOwnLower = checkRetrievalSentence("my name is ali from iran.", OWN_FIELD);
  assert.equal(badOwnLower.isReady, false);
  assert.equal(badOwnLower.checks[0]?.passed, false);
  assert.equal(badOwnLower.checks[1]?.passed, false);

  const badOwnCaps = checkRetrievalSentence("MY NAME IS ALI.", OWN_FIELD);
  assert.equal(badOwnCaps.isReady, false);
  assert.equal(badOwnCaps.checks[2]?.passed, false);

  // Prior Grade 12 dispatch remains intact
  const g12Check = checkRetrievalSentence("Some useful information can be found in this book.", {
    id: "g12-check",
    labelFa: "بررسی",
    placeholderEn: "Some useful information can be found.",
    requiredCues: [],
    targetTense: "g12-3-2-core-modal-passive",
  });
  assert.equal(g12Check.isReady, true);
});

test("Step 1 files obey locked line ceilings and stay pure TypeScript (no React/DOM)", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}types.ts`, 120],
    [`${gp}normalizer.ts`, 140],
    [`${gp}evaluator.ts`, 175],
    [`${gp}retrieval-target-types-grade-7.ts`, 22],
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}alphabet-capitalization.ts`, 145],
    [`${gp}retrieval-alphabet.ts`, 155],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}__tests__/alphabet-retrieval.test.ts`, 165],
  ];

  for (const [filePath, maxLines] of caps) {
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= maxLines, `${filePath} has ${lines} lines (max ${maxLines})`);
    if (!filePath.includes("__tests__")) {
      assert.equal(/from\s+["']react["']|document\.|window\./.test(content), false, `${filePath} must be pure TS`);
    }
  }
});
