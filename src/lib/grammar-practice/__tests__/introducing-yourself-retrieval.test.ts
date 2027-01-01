import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  analyzeClassmateIntroCard,
  analyzeNameDialogue,
  detectFirstLastSwapHint,
  detectMissingVerbIsInWhat,
  detectYourMyNoShift,
  LAST_NAME_SYNONYMS,
  TEXTBOOK_INTRO_EXAMPLE,
  TEXTBOOK_NAME_QUESTIONS,
} from "../introducing-yourself";
import { checkGrade7RetrievalSentence } from "../retrieval-grade-7";
import type { RetrievalPromptField } from "../types";

const DISCLAIMER = "تست آفلاین بازیابی پایه هفتم";

const CARD_FIELD: RetrievalPromptField = {
  id: "g7-1-1-ret-card",
  labelFa: "۱. کارت معرفی همکلاسی جدید:",
  placeholderEn: "My first name is Reza and my last name is Karimi.",
  requiredCues: [],
  targetTense: "g7-1-1-classmate-intro-card",
};

const DIALOGUE_FIELD: RetrievalPromptField = {
  id: "g7-1-1-ret-dialogue",
  labelFa: "۲. مکالمهٔ کوتاه پرسش و پاسخ نام یا فامیل:",
  placeholderEn: "What's your family name? My family name is Ahmadi.",
  requiredCues: [],
  targetTense: "g7-1-1-name-dialogue",
};

test("g7-1-1 source constants align with Grade 7 Lesson 1 page 49 text, note, and examples", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-1");
  assert.ok(sourceLesson, "Expected g7-1-1 in src/data/grade-7/grammar.ts");

  const textBlock = sourceLesson.blocks.find((b) => b.kind === "text");
  assert.ok(textBlock && textBlock.kind === "text" && textBlock.text);
  assert.ok(textBlock.text.includes(TEXTBOOK_INTRO_EXAMPLE.fullSentenceEn));
  assert.ok(textBlock.text.includes(TEXTBOOK_INTRO_EXAMPLE.firstName));
  assert.ok(textBlock.text.includes(TEXTBOOK_INTRO_EXAMPLE.lastName));
  for (const syn of LAST_NAME_SYNONYMS) {
    assert.ok(textBlock.text.toLowerCase().includes(syn), `Expected synonym ${syn} in source text`);
  }

  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);
  for (const item of examplesBlock.items) {
    assert.ok(TEXTBOOK_NAME_QUESTIONS.includes(item.en), `Missing textbook question ${item.en}`);
  }
});

test("pure detectors catch missing verb is/bad apostrophe, your->my no-shift, and first/last swap", () => {
  assert.equal(detectMissingVerbIsInWhat("What your name?"), true);
  assert.equal(detectMissingVerbIsInWhat("Whats your last name?"), true);
  assert.equal(detectMissingVerbIsInWhat("Whats' your first name?"), true);
  assert.equal(detectMissingVerbIsInWhat("What's your name?"), false);
  assert.equal(detectMissingVerbIsInWhat("What is your last name?"), false);

  assert.equal(detectYourMyNoShift("Your name is Ali."), true);
  assert.equal(detectYourMyNoShift("Your last name is Lotfi."), true);
  assert.equal(detectYourMyNoShift("What is your last name? My last name is Lotfi."), false);

  assert.equal(detectFirstLastSwapHint("My first name is Lotfi."), true);
  assert.equal(detectFirstLastSwapHint("My last name is Hassan."), true);
  assert.equal(detectFirstLastSwapHint("My first name is Hassan and my last name is Lotfi."), false);
});

test("g7-1-1 retrieval checker accepts What is/What's and I am/I'm, catches errors, and avoids backticks", () => {
  const validCard1 = checkGrade7RetrievalSentence(
    "My first name is Reza and my last name is Karimi.",
    "my first name is reza and my last name is karimi.",
    CARD_FIELD,
    DISCLAIMER,
  );
  assert.equal(validCard1.isReady, true);

  const validCard2 = checkGrade7RetrievalSentence(
    "First name: Sara, Surname: Ahmadi. I'm Sara Ahmadi.",
    "first name: sara, surname: ahmadi. i'm sara ahmadi.",
    CARD_FIELD,
    DISCLAIMER,
  );
  assert.equal(validCard2.isReady, true);
  assert.equal(analyzeClassmateIntroCard("My first name is Lotfi and my last name is Hassan.").hasSwapHint, true);

  const validDial1 = checkGrade7RetrievalSentence(
    "What's your family name? It's Ahmadi.",
    "what's your family name? it's ahmadi.",
    DIALOGUE_FIELD,
    DISCLAIMER,
  );
  assert.equal(validDial1.isReady, true);

  const validDial2 = checkGrade7RetrievalSentence(
    "What is your name? I am Hassan Lotfi.",
    "what is your name? i am hassan lotfi.",
    DIALOGUE_FIELD,
    DISCLAIMER,
  );
  assert.equal(validDial2.isReady, true);

  const missingIs = checkGrade7RetrievalSentence(
    "What your name? My name is Ali.",
    "what your name? my name is ali.",
    DIALOGUE_FIELD,
    DISCLAIMER,
  );
  assert.equal(missingIs.isReady, false);
  assert.equal(missingIs.checks[0].passed, false);

  const noShift = checkGrade7RetrievalSentence(
    "What's your name? Your name is Ali.",
    "what's your name? your name is ali.",
    DIALOGUE_FIELD,
    DISCLAIMER,
  );
  assert.equal(noShift.isReady, false);
  assert.equal(noShift.checks[1].passed, false);
  assert.equal(analyzeNameDialogue("What is your name?").hasValidAnswer, false);

  const empty = checkGrade7RetrievalSentence("  ", "  ", CARD_FIELD, DISCLAIMER);
  assert.equal(empty.isReady, false);

  for (const res of [validCard1, validCard2, validDial1, validDial2, missingIs, noShift, empty]) {
    assert.equal(res.disclaimerFa.includes("`"), false);
    for (const c of res.checks) {
      assert.equal(c.labelFa.includes("`"), false);
      assert.equal(c.feedbackFa.includes("`"), false);
    }
  }
});

test("Step 1 g7-1-1 domain files obey line caps and pure TypeScript isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 22],
    ["src/lib/grammar-practice/introducing-yourself.ts", 145],
    ["src/lib/grammar-practice/retrieval-introducing-yourself.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/introducing-yourself-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
