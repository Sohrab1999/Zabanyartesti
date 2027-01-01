import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { evaluatePracticeAnswer } from "../evaluator";
import { analyzeJamersakPhrase, diagnoseJamersakMismatch } from "../jamersak-order";
import { checkRetrievalSentence } from "../retrieval-checker";
import {
  completeDiagnosticPhase,
  createPracticeSession,
  submitPracticeAnswer,
} from "../session-engine";
import { buildSessionFixtureTopic, makeFixtureItem } from "./session-fixture";
import type { GrammarPracticeTopic, PracticeItem, RetrievalPromptField } from "../types";

test("diagnoseJamersakMismatch detects material/nationality, color/size and mid-phrase determiner", () => {
  const matNat = diagnoseJamersakMismatch("a nice big new blue cotton Italian shirt");
  assert.ok(matNat?.includes("صفت جنس (cotton)"));
  assert.ok(matNat?.includes("صفت ملیت (Italian)"));
  assert.ok(matNat?.includes("نزدیک‌تر"));

  const colorSize = diagnoseJamersakMismatch("a nice blue big new Italian cotton shirt");
  assert.ok(colorSize?.includes("صفت رنگ (blue)"));
  assert.ok(colorSize?.includes("صفت اندازه (big)"));

  const matAge = diagnoseJamersakMismatch("a beautiful wooden old house");
  assert.ok(matAge?.includes("صفت جنس (wooden)"));
  assert.ok(matAge?.includes("صفت سن (old)"));

  const midDet = diagnoseJamersakMismatch("nice a small black metal box");
  assert.ok(midDet?.includes("معرف (a)"));
  assert.ok(midDet?.includes("ابتدای عبارت"));

  assert.equal(diagnoseJamersakMismatch("a nice big new blue Italian cotton shirt"), undefined);
  assert.equal(diagnoseJamersakMismatch("My friend bought a nice old wooden box."), undefined);
});

test("evaluatePracticeAnswer sets detailFa on Jamersak word-order error and session appends it on hints 1-2", () => {
  const jamersakItem: PracticeItem = makeFixtureItem("q-jam", "word-order", "a nice small black metal box", {
    wordBank: ["metal", "a", "black", "box", "small", "nice"],
    itemErrorRules: [{ errorCode: "l1g2-adjective-order-jamersak", pattern: /.+/ }],
  });
  const evalWrong = evaluatePracticeAnswer({ item: jamersakItem, rawInput: "a nice black small metal box" });
  assert.equal(evalWrong.status, "grammar-error");
  assert.equal(evalWrong.errorCode, "l1g2-adjective-order-jamersak");
  assert.ok(evalWrong.detailFa?.includes("صفت رنگ (black)"));
  assert.ok(evalWrong.detailFa?.includes("صفت اندازه (small)"));

  const nonJamersak = evaluatePracticeAnswer({
    item: makeFixtureItem("q-other", "word-order", "he plays tennis", {
      itemErrorRules: [{ errorCode: "r1-tense-confusion", pattern: /.+/ }],
    }),
    rawInput: "plays he tennis",
  });
  assert.equal(nonJamersak.detailFa, undefined);

  const base = buildSessionFixtureTopic();
  const topic: GrammarPracticeTopic = {
    ...base,
    errorTaxonomy: [
      ...base.errorTaxonomy,
      {
        code: "l1g2-adjective-order-jamersak", titleFa: "ترتیب صفات جمرساک", signalFa: "جمرساک",
        hints: {
          hint1Fa: "پله ۱ جمرساک.", hint2Fa: "پله ۲ جمرساک.",
          finalAnswerFa: "پاسخ نهایی جمرساک.", ruleSummaryFa: "خلاصه جمرساک",
        },
      },
    ],
    remediation: { ...base.remediation, triggerAfterConsecutive: 5 },
    items: [jamersakItem],
  };

  let s = completeDiagnosticPhase(createPracticeSession(topic));
  s = submitPracticeAnswer(s, topic, { rawInput: "a nice black small metal box" });
  assert.equal(s.lastFeedback?.hintLevel, 1);
  assert.ok(s.lastFeedback?.messageFa.startsWith("پله ۱ جمرساک."));
  assert.ok(s.lastFeedback?.messageFa.includes("صفت رنگ (black)"));

  s = submitPracticeAnswer(s, topic, { rawInput: "nice a small black metal box" });
  assert.equal(s.lastFeedback?.hintLevel, 2);
  assert.ok(s.lastFeedback?.messageFa.startsWith("پله ۲ جمرساک."));
  assert.ok(s.lastFeedback?.messageFa.includes("معرف (a)"));

  s = submitPracticeAnswer(s, topic, { rawInput: "a nice small metal black box" });
  assert.equal(s.lastFeedback?.hintLevel, 3);
  assert.equal(s.lastFeedback?.messageFa, "پاسخ نهایی جمرساک.");
});

test("nouns-jamersak-phrase retrieval validates determiner, >=3 categories, Jamersak order and noun", () => {
  const field: RetrievalPromptField = {
    id: "ret-jam", labelFa: "جمرساک", placeholderEn: "a nice small old wooden box",
    requiredCues: [], targetTense: "nouns-jamersak-phrase",
  };
  assert.equal(checkRetrievalSentence("a nice small old wooden box", field).isReady, true);
  assert.equal(checkRetrievalSentence("I bought a nice big new blue Italian cotton shirt.", field).isReady, true);

  const swapped = checkRetrievalSentence("a nice small wooden old box", field);
  assert.equal(swapped.isReady, false);
  const orderCheck = swapped.checks.find((c) => c.id === "jamersak-order");
  assert.equal(orderCheck?.passed, false);
  assert.ok(orderCheck?.feedbackFa.includes("wooden"));
  assert.ok(orderCheck?.feedbackFa.includes("old"));

  const noDet = checkRetrievalSentence("nice small old wooden box", field);
  assert.equal(noDet.isReady, false);
  assert.equal(noDet.checks.find((c) => c.id === "jamersak-determiner")?.passed, false);

  const tooFew = checkRetrievalSentence("a nice big box", field);
  assert.equal(tooFew.isReady, false);
  assert.equal(tooFew.checks.find((c) => c.id === "jamersak-three-categories")?.passed, false);

  const noNoun = checkRetrievalSentence("a nice small old wooden", field);
  assert.equal(noNoun.isReady, false);
  assert.equal(analyzeJamersakPhrase("a nice small old wooden").hasTrailingNoun, false);
});

test("nouns-exception-plural retrieval validates textbook plurals and catches sheeps/pianoes/a+plural", () => {
  const field: RetrievalPromptField = {
    id: "ret-pl", labelFa: "جمع استثنا", placeholderEn: "There are five sheep on the farm.",
    requiredCues: [], targetTense: "nouns-exception-plural",
  };
  assert.equal(checkRetrievalSentence("There are five sheep on the farm.", field).isReady, true);
  assert.equal(checkRetrievalSentence("The old houses have red roofs and two pianos.", field).isReady, true);
  assert.equal(checkRetrievalSentence("The children saw three mice near the knives.", field).isReady, true);

  const sheeps = checkRetrievalSentence("There are ten sheeps on the farm.", field);
  assert.equal(sheeps.isReady, false);
  assert.equal(sheeps.checks.find((c) => c.id === "no-overgeneralized-plural")?.passed, false);

  const pianoes = checkRetrievalSentence("We bought two pianoes last week.", field);
  assert.equal(pianoes.isReady, false);
  assert.equal(pianoes.checks.find((c) => c.id === "no-overgeneralized-plural")?.passed, false);

  const aPlural = checkRetrievalSentence("She met a children near a pianos.", field);
  assert.equal(aPlural.isReady, false);
  assert.equal(aPlural.checks.find((c) => c.id === "no-a-an-before-plural")?.passed, false);

  const plainPlural = checkRetrievalSentence("I have two books on the desk.", field);
  assert.equal(plainPlural.isReady, false);
  assert.equal(plainPlural.checks.find((c) => c.id === "exception-plural-present")?.passed, false);
});

test("all Step 1 created/modified files stay within their strict roadmap line ceilings (<= 190)", () => {
  const ceilings: readonly [string, number][] = [
    ["src/lib/grammar-practice/jamersak-order.ts", 160],
    ["src/lib/grammar-practice/module-types.ts", 115],
    ["src/lib/grammar-practice/types.ts", 120],
    ["src/lib/grammar-practice/evaluator.ts", 175],
    ["src/lib/grammar-practice/session-feedback.ts", 190],
    ["src/lib/grammar-practice/session-engine.ts", 190],
    ["src/lib/grammar-practice/retrieval-nouns-determiners.ts", 165],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/jamersak-and-nouns-retrieval.test.ts", 170],
  ];
  for (const [rel, maxLines] of ceilings) {
    const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (> ${maxLines})`);
  }
});
