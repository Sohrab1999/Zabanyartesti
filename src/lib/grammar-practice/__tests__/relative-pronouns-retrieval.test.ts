import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  QUANTIFIER_PREP_PATTERNS_6, RELATIVE_PRONOUNS_7, THAT_TRIGGER_CUES,
  detectPrepWithWhoOrThat, detectReducedActivePassiveSwap, detectResumptivePronoun,
  detectThatAfterComma, detectValidRelativeClauseSentence, detectWhereWithVerbOrPrep,
  detectWhoForPossession,
} from "../relative-pronouns";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const G12_2_1_FIELDS: readonly RetrievalPromptField[] = [
  { id: "cp", labelFa: "core", placeholderEn: "", requiredCues: [], targetTense: "g12-2-1-core-possession" },
  { id: "pcw", labelFa: "prep/comma/what", placeholderEn: "", requiredCues: [], targetTense: "g12-2-1-prep-comma-what" },
  { id: "wr", labelFa: "where/reduced", placeholderEn: "", requiredCues: [], targetTense: "g12-2-1-where-reduced" },
];

test("Step 1: relative-pronouns constants cover 7 pronouns, 6 quantifier+of patterns, and that-triggers", () => {
  assert.deepEqual(RELATIVE_PRONOUNS_7, ["who", "whom", "which", "that", "where", "when", "whose"]);
  assert.equal(QUANTIFIER_PREP_PATTERNS_6.length, 6);
  assert.ok(THAT_TRIGGER_CUES.includes("the only"));
});

test("Step 1: pure relative clause detectors catch all 6 upstream error codes without false positives", () => {
  // 1. Resumptive pronoun
  assert.ok(detectResumptivePronoun("Raman is the boy who he plays the guitar well."));
  assert.ok(detectResumptivePronoun("This is the dress which I bought it in Paris."));
  assert.ok(detectResumptivePronoun("The man whom we talked to him was angry."));
  assert.equal(detectResumptivePronoun("The dress which I bought in Paris was expensive."), null);
  assert.equal(detectResumptivePronoun("The woman whom my sister met in the hospital is a nurse."), null);

  // 2. Prep + who/that/where/when (without false-firing on demonstrative "on that car")
  assert.ok(detectPrepWithWhoOrThat("The boy to who you talked is my brother."));
  assert.ok(detectPrepWithWhoOrThat("The music to that I listened was great."));
  assert.ok(detectPrepWithWhoOrThat("She has three brothers, two of who live in Tabriz."));
  assert.equal(detectPrepWithWhoOrThat("The music to which I listened was great."), null);
  assert.equal(detectPrepWithWhoOrThat("That young man who saved our brother's life on that car accident is very brave."), null);

  // 3. That after comma
  assert.ok(detectThatAfterComma("My uncle, that was born in Hong Kong, lived overseas."));
  assert.ok(detectThatAfterComma("He was usually late, that always annoyed his father."));
  assert.equal(detectThatAfterComma("My uncle, who was born in Hong Kong, lived overseas."), null);

  // 4. Who/which instead of whose for possession
  assert.ok(detectWhoForPossession("The man who house is very big is my uncle."));
  assert.ok(detectWhoForPossession("I met the woman who brother works in Mahabad."));
  assert.equal(detectWhoForPossession("The man whose house is very big is my uncle."), null);

  // 5. Where + verb, where ... in, or transitive visit with where/in which (line 1162 guard)
  assert.ok(detectWhereWithVerbOrPrep("This is the school where has a big library."));
  assert.ok(detectWhereWithVerbOrPrep("This is the city where he was born in."));
  assert.ok(detectWhereWithVerbOrPrep("Italy is the country where I want to visit."));
  assert.equal(detectWhereWithVerbOrPrep("Stratford is the town where Shakespeare was born."), null);
  assert.equal(detectWhereWithVerbOrPrep("This is the city which he was born in."), null);

  // 6. Reduced active/passive swap
  assert.ok(detectReducedActivePassiveSwap("Most of the students inviting to the party did not come."));
  assert.ok(detectReducedActivePassiveSwap("The person talked to Richard is the new member."));
  assert.equal(detectReducedActivePassiveSwap("Most of the students invited to the party did not come."), null);
  assert.equal(detectReducedActivePassiveSwap("The person talking to Richard is the new member."), null);
});

test("Step 1: g12-2-1 3-axis retrieval passes accurate relative clauses and rejects all 6 error types", () => {
  const valid = checkRetrievalSubmission({
    cp: "The man whose house is very big is my uncle.",
    pcw: "She has three brothers, two of whom are in the army.",
    wr: "Most of the students invited to the party did not come.",
  }, G12_2_1_FIELDS);
  assert.equal(valid.length, 3);
  for (const r of valid) {
    assert.equal(r.checks.length, 3);
    assert.equal(r.isReady, true, `${r.fieldId} should pass: ${JSON.stringify(r.checks)}`);
  }

  assert.equal(detectValidRelativeClauseSentence("The music to which I listened was great.", "prep-comma-what"), true);
  assert.equal(detectValidRelativeClauseSentence("He was usually late, which always annoyed his father.", "prep-comma-what"), true);
  assert.equal(detectValidRelativeClauseSentence("I can't tell you what he wanted me to do.", "prep-comma-what"), true);
  assert.equal(detectValidRelativeClauseSentence("He was the tallest man that I had ever seen.", "prep-comma-what"), true);
  assert.equal(detectValidRelativeClauseSentence("Stratford is the town where Shakespeare was born.", "where-reduced"), true);
  assert.equal(detectValidRelativeClauseSentence("The person talking to Richard is the new member.", "where-reduced"), true);

  const wrong = checkRetrievalSubmission({
    cp: "This is the dress which I bought it in Paris.",
    pcw: "My uncle, that was born in Hong Kong, lived overseas.",
    wr: "This is the city where he was born in.",
  }, G12_2_1_FIELDS);
  for (const r of wrong) assert.equal(r.isReady, false, `${r.fieldId} should fail`);

  // سازگاری کامل با g12-1-1..g12-1-4 و پایه‌های دهم و یازدهم
  const legacy = checkRetrievalSubmission({
    g124: "She didn't read the book, nor did she watch the movie.",
    g123: "Our country is rich in natural resources.",
    g122: "Everybody knows the answer, don't they?",
  }, [
    { id: "g124", labelFa: "c", placeholderEn: "", requiredCues: [], targetTense: "g12-1-4-nor-inversion" },
    { id: "g123", labelFa: "col", placeholderEn: "", requiredCues: [], targetTense: "g12-1-3-prep-idiom" },
    { id: "g122", labelFa: "t", placeholderEn: "", requiredCues: [], targetTense: "g12-1-2-polar-indef" },
  ]);
  assert.ok(legacy.every((r) => r.isReady));
});

test("Step 1: raw line caps and pure TS isolation hold for all Step 1 files", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}module-types.ts`, 110],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-12.ts`, 35],
    [`${gp}retrieval-checker.ts`, 175],
    [`${gp}relative-pronouns.ts`, 155],
    [`${gp}retrieval-relative-pronouns.ts`, 160],
    [`${gp}__tests__/relative-pronouns-retrieval.test.ts`, 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
