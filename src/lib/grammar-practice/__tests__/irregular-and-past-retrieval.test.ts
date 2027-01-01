import assert from "node:assert/strict";
import test from "node:test";
import { IRREGULAR_VERBS } from "../../../data/vision-one/irregular-verbs";
import {
  DID_WITH_IRREGULAR_V2_PATTERN,
  IRREGULAR_BASE_SET,
  IRREGULAR_PAST_SET,
  REGULARIZED_IRREGULAR_PATTERN,
  findIrregularBaseVerbsUsed,
  findIrregularPastVerbsUsed,
  findRegularizedIrregulars,
  hasDidWithPastVerb,
} from "../irregular-verb-detector";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const R2_FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "r2-ret-aff",
    labelFa: "جمله ۱ — مثبت با فعل بی‌قاعده",
    placeholderEn: "I ate dinner at home yesterday.",
    requiredCues: ["yesterday", "last", "ago"],
    targetTense: "past-simple-affirmative",
  },
  {
    id: "r2-ret-neg",
    labelFa: "جمله ۲ — منفی با didn't + V1",
    placeholderEn: "He didn't go to school yesterday.",
    requiredCues: ["didn't", "did not"],
    targetTense: "past-simple-negative",
  },
  {
    id: "r2-ret-q",
    labelFa: "جمله ۳ — سؤالی با Did + S + V1?",
    placeholderEn: "Did she drink milk last night?",
    requiredCues: ["did"],
    targetTense: "past-simple-question",
  },
];

test("irregular-verb-detector loads Vision 1 table and detects regularized forms without false positives", () => {
  assert.ok(IRREGULAR_VERBS.length >= 89, "Expected at least 89 irregular verbs in Vision 1");
  assert.ok(IRREGULAR_BASE_SET.has("eat") && IRREGULAR_PAST_SET.has("ate"));
  assert.ok(IRREGULAR_BASE_SET.has("buy") && IRREGULAR_PAST_SET.has("bought"));

  for (const wrong of ["eated", "drinked", "goed", "buyed", "writed", "taked", "wented", "runned"]) {
    assert.ok(REGULARIZED_IRREGULAR_PATTERN.test(wrong), `Should detect regularized verb: ${wrong}`);
    assert.deepEqual(findRegularizedIrregulars(`He ${wrong} yesterday.`), [wrong]);
  }

  for (const valid of ["showed", "played", "watched", "learned", "burned", "dreamed", "bed", "seed"]) {
    assert.equal(
      REGULARIZED_IRREGULAR_PATTERN.test(valid),
      false,
      `Must NOT falsely flag valid word: ${valid}`,
    );
  }
});

test("hasDidWithPastVerb detects did/didn't + V2 or -ed while allowing V1 and -ed adjectives", () => {
  assert.equal(hasDidWithPastVerb("Did she drank milk last night?"), true);
  assert.equal(hasDidWithPastVerb("He didn't went to school yesterday."), true);
  assert.equal(hasDidWithPastVerb("They did not played football."), true);
  assert.equal(DID_WITH_IRREGULAR_V2_PATTERN.test("didn't ate"), true);

  assert.equal(hasDidWithPastVerb("Did she drink some milk last night?"), false);
  assert.equal(hasDidWithPastVerb("He didn't go to school two days ago."), false);
  assert.equal(hasDidWithPastVerb("Did you cut the paper?"), false);
  assert.equal(hasDidWithPastVerb("Did you tired last night?"), false);
});

test("findIrregularPastVerbsUsed and findIrregularBaseVerbsUsed extract genuine irregular forms", () => {
  assert.deepEqual(findIrregularPastVerbsUsed("We ate dinner and bought tea yesterday."), ["ate", "bought"]);
  assert.deepEqual(findIrregularBaseVerbsUsed("Did she drink milk and go home?"), ["drink", "go"]);
});

test("past-simple retrieval checker validates all 3 sentences (affirmative, negative, question)", () => {
  const results = checkRetrievalSubmission(
    {
      "r2-ret-aff": "We ate a good dinner last night.",
      "r2-ret-neg": "He didn't go to school two days ago.",
      "r2-ret-q": "Did you buy a new book yesterday?",
    },
    R2_FIELDS,
  );
  assert.equal(results.length, 3);
  for (const r of results) {
    assert.equal(r.isReady, true, `Expected ready for ${r.fieldId}: ${JSON.stringify(r.checks)}`);
    assert.ok(r.disclaimerFa.includes("تثبیت شخصی"));
  }
});

test("past-simple retrieval checker flags regularized verb, did+V2, and did+be with constructive hints", () => {
  const reg = checkRetrievalSentence("I buyed a bag yesterday.", R2_FIELDS[0]!);
  assert.equal(reg.isReady, false);
  assert.equal(reg.checks.find((c) => c.id === "irregular-v2")?.passed, false);
  assert.ok(reg.checks[0]!.feedbackFa.includes("buyed"));

  const negBad = checkRetrievalSentence("He didn't went to school.", R2_FIELDS[1]!);
  assert.equal(negBad.isReady, false);
  assert.equal(negBad.checks.find((c) => c.id === "v1-after-didnt")?.passed, false);

  const qBadV2 = checkRetrievalSentence("Did she drank milk yesterday?", R2_FIELDS[2]!);
  assert.equal(qBadV2.isReady, false);
  assert.equal(qBadV2.checks.find((c) => c.id === "v1-after-did-q")?.passed, false);

  const qDidBe = checkRetrievalSentence("Did you tired last night?", R2_FIELDS[2]!);
  assert.equal(qDidBe.isReady, false);
  assert.equal(qDidBe.checks.find((c) => c.id === "did-question-structure")?.passed, false);
  assert.ok(qDidBe.checks[0]!.feedbackFa.includes("Was / Were"));
});
