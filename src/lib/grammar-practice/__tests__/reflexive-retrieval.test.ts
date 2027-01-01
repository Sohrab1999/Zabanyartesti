import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const BY_SELF_FIELD: RetrievalPromptField = {
  id: "l3g2-ret-by-self",
  labelFa: "جملهٔ اول با by + ضمیر انعکاسی (به‌تنهایی)",
  placeholderEn: "She made this cake by herself.",
  requiredCues: ["by myself", "by yourself", "by himself", "by herself", "by ourselves", "by yourselves", "by themselves"],
  targetTense: "reflexive-by-self",
};

const LETS_FIELD: RetrievalPromptField = {
  id: "l3g2-ret-lets",
  labelFa: "جملهٔ دوم با Let's ... ourselves",
  placeholderEn: "Let's paint the room ourselves.",
  requiredCues: ["let's", "ourselves"],
  targetTense: "reflexive-lets-ourselves",
};

test("reflexive-by-self accepts valid sentences with simple, compound, and possessive subjects", () => {
  for (const s of [
    "She made this cake by herself.",
    "Maryam and I cleaned the room by ourselves.",
    "Pari's father repaired his car by himself.",
    "You and your classmates can do this exercise by yourselves.",
    "They painted the house by themselves yesterday.",
  ]) {
    const res = checkRetrievalSentence(s, BY_SELF_FIELD);
    assert.equal(res.isReady, true, `Expected ready for: ${s}`);
    assert.ok(res.checks.every((c) => c.passed));
  }
});

test("reflexive-by-self flags missing by, by + object pronoun, subject mismatch, and nonstandard forms", () => {
  const missingBy = checkRetrievalSentence("She made this cake herself.", BY_SELF_FIELD);
  assert.equal(missingBy.isReady, false);
  assert.equal(missingBy.checks.find((c) => c.id === "ref-by-pattern")?.passed, false);
  assert.match(missingBy.checks.find((c) => c.id === "ref-by-pattern")?.feedbackFa ?? "", /by/);

  const byObj = checkRetrievalSentence("She made this cake by her.", BY_SELF_FIELD);
  assert.equal(byObj.isReady, false);
  assert.match(byObj.checks.find((c) => c.id === "ref-by-pattern")?.feedbackFa ?? "", /مفعولی/);

  const mismatch1 = checkRetrievalSentence("She made this cake by himself.", BY_SELF_FIELD);
  assert.equal(mismatch1.isReady, false);
  assert.equal(mismatch1.checks.find((c) => c.id === "ref-subject-match")?.passed, false);

  const mismatch2 = checkRetrievalSentence("Maryam and I washed the dishes by myself.", BY_SELF_FIELD);
  assert.equal(mismatch2.isReady, false);
  assert.equal(mismatch2.checks.find((c) => c.id === "ref-subject-match")?.passed, false);

  const mismatch3 = checkRetrievalSentence("Pari's father repaired the car by herself.", BY_SELF_FIELD);
  assert.equal(mismatch3.isReady, false);
  assert.equal(mismatch3.checks.find((c) => c.id === "ref-subject-match")?.passed, false);

  for (const bad of [
    "He fixed the bike by hisself.",
    "They cleaned the yard by theirselves.",
    "We finished the work by ourself.",
  ]) {
    const res = checkRetrievalSentence(bad, BY_SELF_FIELD);
    assert.equal(res.isReady, false, `Expected failure for nonstandard form: ${bad}`);
    assert.equal(res.checks.find((c) => c.id === "ref-clean-complete")?.passed, false);
  }
});

test("reflexive-lets-ourselves accepts Let's and Let us with ourselves (with or without by)", () => {
  for (const s of [
    "Let's clean the room ourselves.",
    "Let’s paint the walls by ourselves.",
    "Let us fix the bicycle ourselves.",
  ]) {
    const res = checkRetrievalSentence(s, LETS_FIELD);
    assert.equal(res.isReady, true, `Expected ready for: ${s}`);
    assert.ok(res.checks.every((c) => c.passed));
  }
});

test("reflexive-lets-ourselves flags missing Let's, wrong pronoun, and nonstandard ourself", () => {
  const wrongPronoun = checkRetrievalSentence("Let's clean the room myself.", LETS_FIELD);
  assert.equal(wrongPronoun.isReady, false);
  assert.equal(wrongPronoun.checks.find((c) => c.id === "ref-lets-ourselves")?.passed, false);
  assert.match(wrongPronoun.checks.find((c) => c.id === "ref-lets-ourselves")?.feedbackFa ?? "", /ourselves/);

  const nonstandard = checkRetrievalSentence("Let's clean the room ourself.", LETS_FIELD);
  assert.equal(nonstandard.isReady, false);
  assert.equal(nonstandard.checks.find((c) => c.id === "ref-lets-ourselves")?.passed, false);
  assert.equal(nonstandard.checks.find((c) => c.id === "ref-lets-clean-complete")?.passed, false);

  const missingLets = checkRetrievalSentence("We cleaned the room ourselves.", LETS_FIELD);
  assert.equal(missingLets.isReady, false);
  assert.equal(missingLets.checks.find((c) => c.id === "ref-lets-start")?.passed, false);
});

test("prior retrieval checkers stay unaffected by reflexive dispatch", () => {
  const pc = checkRetrievalSentence("While my mother was cooking, I was studying.", {
    id: "pc",
    labelFa: "parallel",
    placeholderEn: "",
    requiredCues: ["while"],
    targetTense: "past-continuous-parallel",
  });
  assert.equal(pc.isReady, true);
});

test("all Step 1 l3-g2 files strictly obey roadmap line ceilings and zero React/DOM imports", () => {
  const specs: Array<[string, number, boolean]> = [
    ["src/lib/grammar-practice/module-types.ts", 115, true],
    ["src/lib/grammar-practice/retrieval-reflexive.ts", 175, true],
    ["src/lib/grammar-practice/retrieval-checker.ts", 185, true],
    ["src/lib/grammar-practice/__tests__/reflexive-retrieval.test.ts", 150, false],
  ];
  for (const [rel, cap, checkDom] of specs) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (cap ${cap})`);
    assert.equal(/\bfrom\s+["']react["']/.test(content), false, `${rel} imports React`);
    if (checkDom) {
      assert.equal(/\b(window|document)\b/.test(content), false, `${rel} references DOM globals`);
    }
  }
});
