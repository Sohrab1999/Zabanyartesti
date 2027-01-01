import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  detectIngSpellingSlip, GERUND_DUAL_VERBS, GERUND_PREPOSITIONS,
  GERUND_SOURCE_VERBS, GERUND_STRICT_VERBS, SENSORY_VERBS,
} from "../gerund-lexicon";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const SUBJ_FIELD: RetrievalPromptField = {
  id: "g11-2-3-ret-subject",
  labelFa: "فاعل اسم مصدر (یک اسم مصدر مفرد یا دو اسم مصدر با and و فعل جمع)",
  placeholderEn: "Fishing and swimming are my favorite hobbies.",
  requiredCues: ["and", "are"],
  targetTense: "g11-2-3-subject-agreement",
};

const PREP_FIELD: RetrievalPromptField = {
  id: "g11-2-3-ret-prep-verb",
  labelFa: "اسم مصدر پس از حرف اضافه، افعال منبع، go یا NO",
  placeholderEn: "He left the room without saying goodbye.",
  requiredCues: ["without"],
  targetTense: "g11-2-3-prep-or-verb",
};

const SENS_FIELD: RetrievalPromptField = {
  id: "g11-2-3-ret-sensory-comp",
  labelFa: "متمم فاعلی غیرِاستمراری یا فعل حسی (V1 در برابر V-ing)",
  placeholderEn: "I saw my sister washing the dishes in the kitchen.",
  requiredCues: ["saw"],
  targetTense: "g11-2-3-sensory-or-complement",
};

const G11_2_3_FIELDS: readonly RetrievalPromptField[] = [SUBJ_FIELD, PREP_FIELD, SENS_FIELD];

test("gerund lexicon matches exact 27 source verbs (21 strict + 6 dual), 24 prepositions, 9 sensory verbs, and spelling slips", () => {
  assert.equal(GERUND_STRICT_VERBS.length, 21);
  assert.equal(GERUND_DUAL_VERBS.length, 6);
  assert.equal(GERUND_SOURCE_VERBS.length, 27);
  assert.equal(GERUND_PREPOSITIONS.length, 24);
  assert.equal(SENSORY_VERBS.length, 9);
  assert.deepEqual(detectIngSpellingSlip("swiming in the pool is fun"), { wrong: "swiming", correct: "swimming" });
  assert.deepEqual(detectIngSpellingSlip("thanks for inviteing me"), { wrong: "inviteing", correct: "inviting" });
  assert.equal(detectIngSpellingSlip("swimming and inviting are correct"), null);
});

test("g11-2-3-subject-agreement validates single vs compound gerund agreement and catches traps & spelling slips", () => {
  assert.equal(checkRetrievalSentence("Swimming in the sea is very good for your health.", SUBJ_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Fishing and swimming are my favorite hobbies.", SUBJ_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Eating fast food every day causes health problems.", SUBJ_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("I think that learning a foreign language isn't difficult.", SUBJ_FIELD).isReady, true);

  const pluralSingle = checkRetrievalSentence("Reading books every day are useful for students.", SUBJ_FIELD);
  assert.equal(pluralSingle.isReady, false);
  assert.equal(pluralSingle.checks[1].passed, false);

  const singularCompound = checkRetrievalSentence("Fishing and swimming is my favorite summer sport.", SUBJ_FIELD);
  assert.equal(singularCompound.isReady, false);
  assert.equal(singularCompound.checks[1].passed, false);

  const spellingSlip = checkRetrievalSentence("Swiming in the pool is very fun today.", SUBJ_FIELD);
  assert.equal(spellingSlip.isReady, false);
  assert.equal(spellingSlip.checks[0].passed, false);
  assert.match(spellingSlip.checks[0].feedbackFa, /swimming/);
});

test("g11-2-3-prep-or-verb validates prepositions, 27 verbs, go/NO, catches traps, and gives soft guidance on dual verbs", () => {
  assert.equal(checkRetrievalSentence("He left the room without saying goodbye.", PREP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("We enjoy watching scientific movies together.", PREP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Yesterday my mother went shopping for fruit.", PREP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("No fishing in this area.", PREP_FIELD).isReady, true);

  const prepTo = checkRetrievalSentence("Thanks a lot for to invite me today.", PREP_FIELD);
  assert.equal(prepTo.isReady, false);
  assert.equal(prepTo.checks[1].passed, false);

  const strictTo = checkRetrievalSentence("I always enjoy to read history books.", PREP_FIELD);
  assert.equal(strictTo.isReady, false);
  assert.equal(strictTo.checks[1].passed, false);

  const softDual = checkRetrievalSentence("I really like to read history books.", PREP_FIELD);
  assert.equal(softDual.isReady, false);
  assert.equal(softDual.checks[1].passed, false);
  assert.match(softDual.checks[1].feedbackFa, /like\/love\/hate/);
});

test("g11-2-3-sensory-or-complement distinguishes subject complement & sensory V1/V-ing from continuous & to-infinitive", () => {
  assert.equal(checkRetrievalSentence("My favorite hobby is hiking in the mountains.", SENS_FIELD).isReady, true);
  const wholeAct = checkRetrievalSentence("I saw my sister wash the dishes cleanly.", SENS_FIELD);
  assert.equal(wholeAct.isReady, true);
  assert.match(wholeAct.checks[1].feedbackFa, /کل عمل/);

  const partAct = checkRetrievalSentence("I saw my sister washing the dishes quickly.", SENS_FIELD);
  assert.equal(partAct.isReady, true);
  assert.match(partAct.checks[1].feedbackFa, /بخشی از عمل/);

  const continuousTrap = checkRetrievalSentence("They are studying English in the library now.", SENS_FIELD);
  assert.equal(continuousTrap.isReady, false);
  assert.equal(continuousTrap.checks[0].passed, false);
  assert.match(continuousTrap.checks[0].feedbackFa, /استمراری/);

  const sensoryTo = checkRetrievalSentence("I saw my sister to wash the dishes.", SENS_FIELD);
  assert.equal(sensoryTo.isReady, false);
  assert.equal(sensoryTo.checks[1].passed, false);
});

test("checkRetrievalSubmission evaluates all 3 g11-2-3 fields and keeps g11-2-2 and Grade 10 dispatch intact", () => {
  const res = checkRetrievalSubmission({
    "g11-2-3-ret-subject": "Fishing and swimming are my favorite hobbies.",
    "g11-2-3-ret-prep-verb": "He left the room without saying goodbye.",
    "g11-2-3-ret-sensory-comp": "I saw my sister washing the dishes quickly.",
  }, G11_2_3_FIELDS);
  assert.equal(res.every((r) => r.isReady), true);

  const compat = checkRetrievalSubmission({
    c1: "I picked them up from the kitchen table.",
    c2: "This fresh soup tastes delicious after a cold day.",
  }, [
    { id: "c1", labelFa: "g11-2-2", placeholderEn: "", requiredCues: [], targetTense: "g11-2-2-separable-pronoun" },
    { id: "c2", labelFa: "v1", placeholderEn: "", requiredCues: [], targetTense: "adverbs-linking-adjective" },
  ]);
  assert.equal(compat.every((r) => r.isReady), true);
});

test("Step 1 g11-2-3 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/gerund-lexicon.ts", 110],
    ["src/lib/grammar-practice/retrieval-gerund.ts", 165],
    ["src/lib/grammar-practice/__tests__/gerund-retrieval.test.ts", 160],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
