import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const INTERRUPTED_FIELD: RetrievalPromptField = {
  id: "l3g1-ret-interrupted",
  labelFa: "جمله ۱ — یک عمل در جریان و یک عمل قطع‌کننده",
  placeholderEn: "I was studying when my friend called me yesterday.",
  requiredCues: [],
  targetTense: "past-continuous-interrupted",
};

const PARALLEL_FIELD: RetrievalPromptField = {
  id: "l3g1-ret-parallel",
  labelFa: "جمله ۲ — دو عمل هم‌زمان و طولانی با while",
  placeholderEn: "While my mother was cooking, I was studying.",
  requiredCues: [],
  targetTense: "past-continuous-parallel",
};

test("past-continuous-interrupted accepts valid regular and irregular interrupting past simple clauses", () => {
  const regular = checkRetrievalSentence("I was studying when my friend called me yesterday.", INTERRUPTED_FIELD);
  assert.equal(regular.isReady, true);

  const irregular = checkRetrievalSentence("While she was walking home, she saw an old friend.", INTERRUPTED_FIELD);
  assert.equal(irregular.isReady, true);

  const negativePast = checkRetrievalSentence("He didn't hear the phone while he was listening to music.", INTERRUPTED_FIELD);
  assert.equal(negativePast.isReady, true);
});

test("past-continuous-interrupted flags was/were mismatch, present continuous, missing was/were, stative -ing, and regularized irregulars", () => {
  const agreementErr = checkRetrievalSentence("While we was studying yesterday, my brother called.", INTERRUPTED_FIELD);
  assert.equal(agreementErr.isReady, false);
  assert.equal(agreementErr.checks.find((c) => c.id === "pc-int-continuous")?.passed, false);

  const presentCont = checkRetrievalSentence("She is cleaning her room when somebody knocked at the door.", INTERRUPTED_FIELD);
  assert.equal(presentCont.isReady, false);
  assert.equal(presentCont.checks.find((c) => c.id === "pc-int-continuous")?.passed, false);
  assert.equal(presentCont.checks.find((c) => c.id === "pc-int-no-stative")?.passed, false);

  const missingBe = checkRetrievalSentence("While John sleeping, someone stole his car.", INTERRUPTED_FIELD);
  assert.equal(missingBe.isReady, false);
  assert.equal(missingBe.checks.find((c) => c.id === "pc-int-continuous")?.passed, false);

  const stativeSee = checkRetrievalSentence("While he was swimming in the river, he was seeing a big fish.", INTERRUPTED_FIELD);
  assert.equal(stativeSee.isReady, false);
  assert.equal(stativeSee.checks.find((c) => c.id === "pc-int-no-stative")?.passed, false);

  const stativeHear = checkRetrievalSentence("While Zahra was walking along the street, she was hearing a noise.", INTERRUPTED_FIELD);
  assert.equal(stativeHear.isReady, false);
  assert.equal(stativeHear.checks.find((c) => c.id === "pc-int-no-stative")?.passed, false);

  const regularized = checkRetrievalSentence("While Zahra was walking along the street, she heared a noise.", INTERRUPTED_FIELD);
  assert.equal(regularized.isReady, false);
  assert.equal(regularized.checks.find((c) => c.id === "pc-int-conj-and-past")?.passed, false);

  const regularizedCome = checkRetrievalSentence("Narin was watching a movie when I comed in.", INTERRUPTED_FIELD);
  assert.equal(regularizedCome.isReady, false);
  assert.equal(regularizedCome.checks.find((c) => c.id === "pc-int-conj-and-past")?.passed, false);
});

test("past-continuous-parallel accepts two simultaneous was/were + V-ing clauses with while/when/as", () => {
  const whileOk = checkRetrievalSentence("While my mother was cooking, I was studying.", PARALLEL_FIELD);
  assert.equal(whileOk.isReady, true);

  const pluralOk = checkRetrievalSentence("While they were playing football, we were watching them.", PARALLEL_FIELD);
  assert.equal(pluralOk.isReady, true);

  const asOk = checkRetrievalSentence("As the teacher was talking, the students were taking notes.", PARALLEL_FIELD);
  assert.equal(asOk.isReady, true);
});

test("past-continuous-parallel flags single continuous clause, non-participle -ing nouns, agreement errors, and stative -ing", () => {
  const onlyOne = checkRetrievalSentence("While my mother was cooking, I studied my lessons.", PARALLEL_FIELD);
  assert.equal(onlyOne.isReady, false);
  assert.equal(onlyOne.checks.find((c) => c.id === "pc-par-two-continuous")?.passed, false);

  const nonParticipleNoun = checkRetrievalSentence("While she was cooking in the morning, it was a boring meeting.", PARALLEL_FIELD);
  assert.equal(nonParticipleNoun.isReady, false);
  assert.equal(nonParticipleNoun.checks.find((c) => c.id === "pc-par-two-continuous")?.passed, false);

  const agreementErr = checkRetrievalSentence("While they was playing football, she were watching them.", PARALLEL_FIELD);
  assert.equal(agreementErr.isReady, false);
  assert.equal(agreementErr.checks.find((c) => c.id === "pc-par-clean-tense")?.passed, false);

  const stativeParallel = checkRetrievalSentence("While I was studying, I was knowing every answer.", PARALLEL_FIELD);
  assert.equal(stativeParallel.isReady, false);
  assert.equal(stativeParallel.checks.find((c) => c.id === "pc-par-clean-tense")?.passed, false);
});

test("checkRetrievalSubmission evaluates both l3-g1 fields together cleanly", () => {
  const results = checkRetrievalSubmission(
    {
      "l3g1-ret-interrupted": "She was cleaning her room when somebody knocked at the door.",
      "l3g1-ret-parallel": "While Ali was reading a book, his brother was watching TV.",
    },
    [INTERRUPTED_FIELD, PARALLEL_FIELD],
  );
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.isReady));
});

test("Step 1 l3-g1 files strictly obey roadmap raw-line ceilings and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 115],
    ["src/lib/grammar-practice/retrieval-past-continuous.ts", 175],
    ["src/lib/grammar-practice/retrieval-checker.ts", 180],
    ["src/lib/grammar-practice/__tests__/past-continuous-retrieval.test.ts", 155],
  ];
  for (const [rel, max] of caps) {
    const raw = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = raw.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
    assert.ok(!/from\s+["']react["']/.test(raw), `${rel} must not import React`);
    if (!rel.includes("__tests__")) {
      assert.ok(!/\b(?:document|window)\b/.test(raw), `${rel} must not depend on DOM globals`);
    }
  }
});
