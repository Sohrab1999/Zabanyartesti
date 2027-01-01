/**
 * تست واحد قدم ۱ برای مبحث `grade-12:g12-1-3` (کلمات هم‌آیندی):
 * آزمون دقیق ۸۳ هم‌آیندی منبع بدون تکرار، ۴ جفت دوصورتی چاپی/استاندارد، ۴ جفت مترادف جدول،
 * تشخیص ۴ الگوی خطا، بررسی بازیابی ۳محوری آفلاین، سازگاری با g12-1-1/g12-1-2 و سقف خطوط.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

import {
  ADJ_NOUN_COLLOCATIONS_17, ALL_SOURCE_COLLOCATIONS_83,
  detectIntensifierSwap, detectLiteralPersianVerb, detectMakeDoSwap,
  detectValidCollocationSentence, detectWrongCollocationPrep,
  NOUN_NOUN_COLLOCATIONS_15, PREP_FIXED_COLLOCATIONS_19,
  TABLE_NATIVE_DUAL_PAIRS_4, TEXTBOOK_STANDARD_DUAL_PAIRS_4,
  VERB_NOUN_COLLOCATIONS_32,
} from "../collocations";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const field = (id: string, targetTense: RetrievalPromptField["targetTense"]): RetrievalPromptField => ({
  id, labelFa: id, placeholderEn: "", requiredCues: [], targetTense,
});

const rawLines = (rel: string): number =>
  readFileSync(resolve(process.cwd(), rel), "utf8").split(/\r?\n/).length;

test("g12-1-3 collocations lexicon covers exact 83 unique source rows and dual pairs", () => {
  assert.equal(VERB_NOUN_COLLOCATIONS_32.length, 32);
  assert.equal(ADJ_NOUN_COLLOCATIONS_17.length, 17);
  assert.equal(NOUN_NOUN_COLLOCATIONS_15.length, 15);
  assert.equal(PREP_FIXED_COLLOCATIONS_19.length, 19);
  assert.equal(ALL_SOURCE_COLLOCATIONS_83.length, 83);
  assert.equal(new Set(ALL_SOURCE_COLLOCATIONS_83).size, 83);
  assert.equal(TEXTBOOK_STANDARD_DUAL_PAIRS_4.length, 4);
  assert.equal(TABLE_NATIVE_DUAL_PAIRS_4.length, 4);

  assert.ok(ALL_SOURCE_COLLOCATIONS_83.includes("burst into tears"));
  assert.ok(ALL_SOURCE_COLLOCATIONS_83.includes("spare no pain"));
  assert.ok(ALL_SOURCE_COLLOCATIONS_83.includes("baggage reclaim"));
  assert.ok(ALL_SOURCE_COLLOCATIONS_83.includes("put emphasis on sth"));
  assert.ok(ALL_SOURCE_COLLOCATIONS_83.includes("balanced diet"));
});

test("g12-1-3 detectors flag all 4 misconception patterns accurately", () => {
  assert.ok(detectMakeDoSwap("Please do not do a mistake in the test."));
  assert.ok(detectMakeDoSwap("He made his homework before dinner."));
  assert.equal(detectMakeDoSwap("She made a mistake while doing her homework."), undefined);

  assert.ok(detectIntensifierSwap("We drove slowly in the strong rain."));
  assert.ok(detectIntensifierSwap("There was a heavy wind last night."));
  assert.ok(detectIntensifierSwap("He eats quick food every day."));
  assert.ok(detectIntensifierSwap("I cooked a fast meal for lunch."));
  assert.equal(detectIntensifierSwap("Heavy rain and strong wind stopped fast food delivery."), undefined);

  assert.ok(detectLiteralPersianVerb("Tourists get photos of the bridge."));
  assert.ok(detectLiteralPersianVerb("Students should give attention to the teacher."));
  assert.ok(detectLiteralPersianVerb("We rode a plane to Shiraz."));
  assert.ok(detectLiteralPersianVerb("My sister cooked a cake for my birthday."));
  assert.equal(detectLiteralPersianVerb("We boarded the plane and took photos."), undefined);

  assert.ok(detectWrongCollocationPrep("Iran is rich of natural resources."));
  assert.ok(detectWrongCollocationPrep("He learned the poem with heart."));
  assert.ok(detectWrongCollocationPrep("Teachers put emphasis in teamwork."));
  assert.ok(detectWrongCollocationPrep("Please forgive me about my mistake."));
  assert.ok(detectWrongCollocationPrep("Students have access of the library."));
  assert.equal(detectWrongCollocationPrep("Our country is rich in oil and we learn poems by heart."), undefined);
});

test("g12-1-3 valid collocation detector supports inflections and dual variants", () => {
  assert.equal(detectValidCollocationSentence("Yesterday Reza made a big mistake.", "verb-noun"), true);
  assert.equal(detectValidCollocationSentence("They take turns on the computer.", "verb-noun"), true);
  assert.equal(detectValidCollocationSentence("He caught the flu last winter.", "verb-noun"), true);
  assert.equal(detectValidCollocationSentence("We will spare no efforts to help.", "verb-noun"), true);
  assert.equal(detectValidCollocationSentence("She has a runny nose and a sore throat.", "adj-noun"), true);
  assert.equal(detectValidCollocationSentence("We picked up our bags at baggage reclaim.", "adj-noun"), true);
  assert.equal(detectValidCollocationSentence("People around the world speak English.", "prep-idiom"), true);
  assert.equal(detectValidCollocationSentence("My grandfather is hard of hearing.", "prep-idiom"), true);
});

test("g12-1-3 retrieval checker evaluates all 3 axes offline and preserves prior grades", () => {
  const vnPass = checkRetrievalSentence(
    "We boarded the plane after paying attention to the announcement.",
    field("ret-vn", "g12-1-3-verb-noun"),
  );
  assert.equal(vnPass.isReady, true);
  assert.equal(vnPass.checks.length, 3);

  const vnFail = checkRetrievalSentence(
    "Yesterday he did a mistake when he rode a plane.",
    field("ret-vn-bad", "g12-1-3-verb-noun"),
  );
  assert.equal(vnFail.isReady, false);

  const anPass = checkRetrievalSentence(
    "Because of the heavy rain and strong wind, we had a quick meal.",
    field("ret-an", "g12-1-3-adj-noun"),
  );
  assert.equal(anPass.isReady, true);

  const anFail = checkRetrievalSentence(
    "Because of the strong rain, we bought some quick food.",
    field("ret-an-bad", "g12-1-3-adj-noun"),
  );
  assert.equal(anFail.isReady, false);

  const piPass = checkRetrievalSentence(
    "Our country is rich in natural resources and people learn poems by heart.",
    field("ret-pi", "g12-1-3-prep-idiom"),
  );
  assert.equal(piPass.isReady, true);

  const piFail = checkRetrievalSentence(
    "Our country is rich of natural resources and he knows it with heart.",
    field("ret-pi-bad", "g12-1-3-prep-idiom"),
  );
  assert.equal(piFail.isReady, false);

  // سازگاری کامل با g12-1-1 و g12-1-2 و پایه‌های ۱۰ و ۱۱
  assert.equal(
    checkRetrievalSentence("Everybody knows the answer, don't they?", field("g12-2", "g12-1-2-polar-indef")).isReady,
    true,
  );
  assert.equal(
    checkRetrievalSentence("The accident happened last night in Tehran.", field("g12-1", "g12-1-1-intransitive-active")).isReady,
    true,
  );
});

test("Step 1 files stay pure TS and under strict line-count budgets", () => {
  const limits: ReadonlyArray<readonly [string, number]> = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 35],
    ["src/lib/grammar-practice/collocations.ts", 155],
    ["src/lib/grammar-practice/retrieval-collocations.ts", 160],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 35],
    ["src/lib/grammar-practice/__tests__/collocations-retrieval.test.ts", 165],
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
  ];
  for (const [rel, max] of limits) {
    const lines = rawLines(rel);
    assert.ok(lines <= max, `${rel} has ${lines} lines > ${max}`);
    const content = readFileSync(resolve(process.cwd(), rel), "utf8");
    assert.equal(/\bfrom\s+["']react["']/.test(content), false, `${rel} must stay Pure TS`);
    if (!rel.includes("__tests__")) {
      assert.equal(/\b(?:window|document|localStorage)\b/.test(content), false, `${rel} must avoid DOM tokens`);
    }
  }
});
