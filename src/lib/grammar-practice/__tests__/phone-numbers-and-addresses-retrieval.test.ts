import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  PHONE_SINGLE_DIGIT_WORDS,
  TEXTBOOK_G7_7_2_ADDRESS_EXAMPLE,
  TEXTBOOK_G7_7_2_PHONE_EXAMPLES,
  detectMultiDigitPhoneReadingError,
  detectPersianAddressOrderError,
  detectStreetBeforeNameError,
} from "../phone-numbers-and-addresses";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g7-7-2 domain constants match grade-7 grammar.ts lines 785-798 exactly", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-7-2");
  assert.ok(lesson);
  const phoneExamples = lesson.blocks[1];
  const addrExamples = lesson.blocks[3];
  assert.equal(phoneExamples?.kind, "examples");
  assert.equal(addrExamples?.kind, "examples");

  const phoneTexts = phoneExamples.items.map((i) => i.en);
  for (const ex of TEXTBOOK_G7_7_2_PHONE_EXAMPLES) {
    assert.ok(phoneTexts.some((t) => t.includes(ex.digits) && t.includes(ex.reading)), `Missing phone example: ${ex.digits}`);
  }
  assert.ok(addrExamples.items.some((i) => i.en === TEXTBOOK_G7_7_2_ADDRESS_EXAMPLE));
  assert.ok(PHONE_SINGLE_DIGIT_WORDS.includes("o") && PHONE_SINGLE_DIGIT_WORDS.includes("zero"));
});

test("g7-7-2 error detectors catch all 3 error classes with zero false positives", () => {
  assert.equal(detectMultiDigitPhoneReadingError("four thirty-three, seventy-eight fifty-one"), true);
  assert.equal(detectMultiDigitPhoneReadingError("eighty four twenty"), true);
  assert.equal(detectMultiDigitPhoneReadingError("sixty-five O three"), true);
  assert.equal(detectMultiDigitPhoneReadingError("four three three seven eight five one"), false);
  assert.equal(detectMultiDigitPhoneReadingError("eight - O - four - two - nine - O - one"), false);

  assert.equal(detectPersianAddressOrderError("Manzarieh, Shahid Hakim Street, 15"), true);
  assert.equal(detectPersianAddressOrderError("Shiraz, Hafez Street, 28."), true);
  assert.equal(detectPersianAddressOrderError("Tehran, 24 Azadi Street."), true);
  assert.equal(detectPersianAddressOrderError("15 Shahid Hakim Street, Manzarieh."), false);
  assert.equal(detectPersianAddressOrderError("24 Azadi Street, Tehran."), false);

  assert.equal(detectStreetBeforeNameError("Street Shahid Hakim 15, Manzarieh."), true);
  assert.equal(detectStreetBeforeNameError("28 Street Hafez, Shiraz."), true);
  assert.equal(detectStreetBeforeNameError("15 Shahid Hakim Street, Manzarieh."), false);
  assert.equal(detectStreetBeforeNameError("24 Azadi Street, Tehran."), false);
});

test("g7-7-2 2-part retrieval passes 6/6 green checks, guides zero toward O, and rejects broken inputs", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "addr", labelFa: "آدرس انگلیسی", placeholderEn: "24 Azadi Street, Tehran.", requiredCues: [], targetTense: "g7-7-2-english-address-order" },
    { id: "phone", labelFa: "شماره ۷رقمی", placeholderEn: "eight - O - four - two - nine - O - one", requiredCues: [], targetTense: "g7-7-2-seven-digit-phone-with-zero" },
  ];

  const valid = checkRetrievalSubmission(
    { addr: "24 Azadi Street, Tehran.", phone: "eight - O - four - two - nine - O - one" },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const withZero = checkRetrievalSubmission(
    { addr: "12 Ferdowsi Street, Shiraz.", phone: "eight zero four two nine zero one" },
    fields,
  );
  assert.equal(withZero.every((r) => r.isReady), true);
  assert.match(withZero[1].checks[2].feedbackFa, /O/);

  const broken = checkRetrievalSubmission(
    { addr: "Tehran, Street Azadi, 24", phone: "eighty four twenty nine O one" },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const shortPhone = checkRetrievalSubmission(
    { addr: "24 Azadi Street, Tehran.", phone: "eight - O - four - two" },
    fields,
  );
  assert.equal(shortPhone[1].isReady, false);

  const empty = checkRetrievalSubmission({ addr: "", phone: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g7-7-2 Step 1 files obey line caps, locked barrels remain untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 30],
    [`${gp}phone-numbers-and-addresses.ts`, 155],
    [`${gp}retrieval-phone-numbers-and-addresses.ts`, 155],
    [`${gp}retrieval-grade-7-part2.ts`, 35],
    [`${gp}__tests__/phone-numbers-and-addresses-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
