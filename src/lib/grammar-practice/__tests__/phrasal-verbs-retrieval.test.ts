import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  INSEPARABLE_PHRASAL_ENTRIES, OBJECT_PRONOUNS, SEPARABLE_PARTICLES,
  SEPARABLE_PHRASAL_VERBS, SUBJECT_ONLY_PRONOUNS,
} from "../phrasal-verbs-lexicon";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const SEP_FIELD: RetrievalPromptField = {
  id: "g11-2-2-ret-sep",
  labelFa: "فعل جداشدنی با ضمیر مفعولی در وسط",
  placeholderEn: "I picked them up from the kitchen table.",
  requiredCues: ["picked", "up"],
  targetTense: "g11-2-2-separable-pronoun",
};

const INSEP_FIELD: RetrievalPromptField = {
  id: "g11-2-2-ret-insep",
  labelFa: "فعل یا صفت جدانشدنی با مفعول پس از حرف اضافه",
  placeholderEn: "We must wait for her at the bus station.",
  requiredCues: ["wait for"],
  targetTense: "g11-2-2-inseparable-object",
};

const PAIR_FIELD: RetrievalPromptField = {
  id: "g11-2-2-ret-pair",
  labelFa: "جفت مفعول اسمی و ضمیری یا تقابل جداشدنی و جدانشدنی",
  placeholderEn: "Turn the TV on, or turn it on now.",
  requiredCues: ["turn", "on"],
  targetTense: "g11-2-2-noun-vs-pronoun-pair",
};

const G11_2_2_FIELDS: readonly RetrievalPromptField[] = [SEP_FIELD, INSEP_FIELD, PAIR_FIELD];

test("phrasal-verbs lexicon matches exact 20 separable + 50 inseparable tables, dual look up, and keep off alias", () => {
  assert.equal(SEPARABLE_PHRASAL_VERBS.length, 20);
  assert.equal(INSEPARABLE_PHRASAL_ENTRIES.length, 50);
  assert.equal(OBJECT_PRONOUNS.length, 7);
  assert.equal(SUBJECT_ONLY_PRONOUNS.length, 5);
  assert.equal(SEPARABLE_PARTICLES.length, 8);
  assert.equal(SEPARABLE_PHRASAL_VERBS.every((e) => e.separable === true), true);
  assert.equal(INSEPARABLE_PHRASAL_ENTRIES.every((e) => e.separable === false), true);

  const sepLookUp = SEPARABLE_PHRASAL_VERBS.find((e) => e.id === "look-up-sep");
  const insepLookUp = INSEPARABLE_PHRASAL_ENTRIES.find((e) => e.id === "look-up-insep");
  assert.ok(sepLookUp?.dualNoteFa && insepLookUp?.dualNoteFa);

  const keepOff = INSEPARABLE_PHRASAL_ENTRIES.find((e) => e.id === "keep-off");
  assert.equal(keepOff?.ocrAlias, "keep of");
  assert.equal(keepOff?.preps.includes("off") && keepOff?.preps.includes("of"), true);
});

test("g11-2-2-separable-pronoun accepts middle object pronoun, catches traps, and handles out-of-lexicon safely", () => {
  assert.equal(checkRetrievalSentence("I picked them up from the floor.", SEP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Please turn it on right now.", SEP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("She looked it up in the dictionary.", SEP_FIELD).isReady, true);

  const afterParticle1 = checkRetrievalSentence("Turn on it please right now.", SEP_FIELD);
  assert.equal(afterParticle1.isReady, false);
  assert.equal(afterParticle1.checks[1].passed, false);

  const afterParticle2 = checkRetrievalSentence("I picked up them from the floor.", SEP_FIELD);
  assert.equal(afterParticle2.isReady, false);
  assert.equal(afterParticle2.checks[1].passed, false);

  const subjTrap = checkRetrievalSentence("I picked they up from the floor.", SEP_FIELD);
  assert.equal(subjTrap.isReady, false);
  assert.equal(subjTrap.checks[1].passed, false);

  const outOfTable = checkRetrievalSentence("She sorted it out before the meeting started.", SEP_FIELD);
  assert.equal(outOfTable.isReady, false);
  assert.equal(outOfTable.checks[0].passed, false);
  assert.match(outOfTable.checks[0].feedbackFa, /خارج از جدول ۷۰ موردی/);
});

test("g11-2-2-inseparable-object accepts object after prep and catches split inseparable and subject pronoun traps", () => {
  assert.equal(checkRetrievalSentence("We must wait for her at the station.", INSEP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("He is afraid of them in the zoo.", INSEP_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Please keep off the wet grass today.", INSEP_FIELD).isReady, true);

  const splitLook = checkRetrievalSentence("He looked him after all evening.", INSEP_FIELD);
  assert.equal(splitLook.isReady, false);
  assert.equal(splitLook.checks[1].passed, false);

  const splitAdj = checkRetrievalSentence("She is afraid them of every night.", INSEP_FIELD);
  assert.equal(splitAdj.isReady, false);
  assert.equal(splitAdj.checks[1].passed, false);

  const splitDepend = checkRetrievalSentence("They depend him on for every decision.", INSEP_FIELD);
  assert.equal(splitDepend.isReady, false);
  assert.equal(splitDepend.checks[1].passed, false);

  const subjPrep = checkRetrievalSentence("We wait for he at the bus stop.", INSEP_FIELD);
  assert.equal(subjPrep.isReady, false);
  assert.equal(subjPrep.checks[1].passed, false);
});

test("g11-2-2-noun-vs-pronoun-pair accepts both noun positions and separable-vs-inseparable contrast", () => {
  assert.equal(checkRetrievalSentence("Turn the TV on, or turn it on now.", PAIR_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Turn on the TV, or turn it on now.", PAIR_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Put your jacket on and depend on him.", PAIR_FIELD).isReady, true);

  const badPronPair = checkRetrievalSentence("Turn the TV on, or turn on it now.", PAIR_FIELD);
  assert.equal(badPronPair.isReady, false);
  assert.equal(badPronPair.checks[1].passed, false);

  const badSplitPair = checkRetrievalSentence("Put your jacket on and depend him on.", PAIR_FIELD);
  assert.equal(badSplitPair.isReady, false);
  assert.equal(badSplitPair.checks[1].passed, false);
});

test("checkRetrievalSubmission evaluates all 3 g11-2-2 fields and keeps g11-1-1..g11-2-1 and Grade 10 dispatch intact", () => {
  const res = checkRetrievalSubmission({
    "g11-2-2-ret-sep": "I picked them up from the floor.",
    "g11-2-2-ret-insep": "We must wait for her at the station.",
    "g11-2-2-ret-pair": "Put your jacket on and depend on him.",
  }, G11_2_2_FIELDS);
  assert.equal(res.every((r) => r.isReady), true);

  const compat = checkRetrievalSubmission({
    c1: "She has lived in Tabriz since she moved here in 1398.",
    c2: "This fresh soup tastes delicious after a cold day.",
  }, [
    { id: "c1", labelFa: "g11-2-1", placeholderEn: "", requiredCues: [], targetTense: "g11-2-1-since-clause" },
    { id: "c2", labelFa: "v1", placeholderEn: "", requiredCues: [], targetTense: "adverbs-linking-adjective" },
  ]);
  assert.equal(compat.every((r) => r.isReady), true);
});

test("Step 1 g11-2-2 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/phrasal-verbs-lexicon.ts", 105],
    ["src/lib/grammar-practice/retrieval-phrasal-verbs.ts", 165],
    ["src/lib/grammar-practice/__tests__/phrasal-verbs-retrieval.test.ts", 155],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
