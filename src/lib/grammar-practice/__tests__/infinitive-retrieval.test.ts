import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DUAL_FORM_VERBS_12,
  INFINITIVE_ADJECTIVES_27,
  detectConjugatedAfterTo,
  detectNotToOrderError,
  detectPurposeMarkerMismatch,
  detectStopPattern,
  detectToAfterMakeLetActive,
  detectTooEnoughPositionError,
} from "../infinitive-with-to";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const makeField = (
  id: string,
  targetTense: RetrievalPromptField["targetTense"],
): RetrievalPromptField => ({
  id,
  labelFa: "آزمون",
  placeholderEn: "Write a sentence...",
  targetTense,
  requiredCues: [],
});

test("g11-3-3 lexicon covers all 27 textbook adjectives (+synonyms) and 12 dual-form verbs", () => {
  assert.equal(INFINITIVE_ADJECTIVES_27.length, 29);
  for (const adj of ["happy", "sorry", "afraid", "forbidden", "safe", "surprised", "lucky", "careful", "fortunate", "willing", "careless"]) {
    assert.ok(INFINITIVE_ADJECTIVES_27.includes(adj), `missing adjective ${adj}`);
  }
  assert.equal(DUAL_FORM_VERBS_12.length, 12);
  for (const verb of ["like", "love", "hate", "prefer", "intend", "need", "remember", "forget", "begin", "start", "continue", "stop"]) {
    assert.ok(DUAL_FORM_VERBS_12.includes(verb), `missing dual verb ${verb}`);
  }
});

test("g11-3-3 detectors catch not-to order, conjugated verbs, make/let active to, purpose mismatch, and enough swap", () => {
  assert.ok(detectNotToOrderError("She promised to not make that mistake."));
  assert.ok(detectNotToOrderError("He didn't to go."));
  assert.equal(detectNotToOrderError("She promised not to make that mistake."), null);

  assert.ok(detectConjugatedAfterTo("She decided to learned Spanish."));
  assert.ok(detectConjugatedAfterTo("Water is safe to drinking."));
  assert.equal(detectConjugatedAfterTo("They usually go to school by bus."), null);
  assert.equal(detectConjugatedAfterTo("I look forward to seeing you."), null);

  assert.ok(detectToAfterMakeLetActive("My father didn't let me to go out."));
  assert.ok(detectToAfterMakeLetActive("The teacher made the students to read twice."));
  assert.equal(detectToAfterMakeLetActive("He was made to leave the class."), null);
  assert.equal(detectToAfterMakeLetActive("They make robots to help doctors."), null);

  assert.ok(detectPurposeMarkerMismatch("He studied hard in order to he can pass."));
  assert.ok(detectPurposeMarkerMismatch("She went early so that catch the bus."));
  assert.equal(detectPurposeMarkerMismatch("She went early so that she could catch the bus."), null);

  assert.ok(detectTooEnoughPositionError("He has money enough to buy it."));
  assert.ok(detectTooEnoughPositionError("Ali is enough old to drive."));
  assert.equal(detectTooEnoughPositionError("Raman doesn't have enough money to buy that bicycle."), null);

  assert.equal(detectStopPattern("Fortunately, my father stopped smoking."), "stop-gerund");
  assert.equal(detectStopPattern("I stopped for a minute to buy a newspaper."), "stop-infinitive");
});

test("g11-3-3 Axis 1 retrieval checks not to + V1 and purpose structures", () => {
  const f = makeField("r1", "g11-3-3-infinitive-neg-purpose");
  assert.equal(checkRetrievalSentence("The students promised not to make mistakes.", f).isReady, true);
  assert.equal(checkRetrievalSentence("He went to the library in order to study his lessons.", f).isReady, true);
  assert.equal(checkRetrievalSentence("She woke up early so that she could catch the bus.", f).isReady, true);
  assert.equal(checkRetrievalSentence("The students promised to not make mistakes.", f).isReady, false);
  assert.equal(checkRetrievalSentence("He went to the library in order to he can study.", f).isReady, false);
});

test("g11-3-3 Axis 2 retrieval checks make / let / help including passive and product make", () => {
  const f = makeField("r2", "g11-3-3-make-let-help");
  assert.equal(checkRetrievalSentence("The teacher didn't let the students speak in class.", f).isReady, true);
  assert.equal(checkRetrievalSentence("The coach made the players run faster.", f).isReady, true);
  assert.equal(checkRetrievalSentence("Raman helped me repair my car yesterday.", f).isReady, true);
  assert.equal(checkRetrievalSentence("Raman helped me to repair my car yesterday.", f).isReady, true);
  assert.equal(checkRetrievalSentence("They make special robots to help doctors.", f).isReady, true);
  assert.equal(checkRetrievalSentence("He was made to leave the room quickly.", f).isReady, true);
  assert.equal(checkRetrievalSentence("The teacher didn't let the students to speak.", f).isReady, false);
  assert.equal(checkRetrievalSentence("The coach made the players to run faster.", f).isReady, false);
});

test("g11-3-3 Axis 3 retrieval checks stop contrast and too / enough structures", () => {
  const f = makeField("r3", "g11-3-3-stop-contrast");
  assert.equal(checkRetrievalSentence("Fortunately, my father stopped smoking last year.", f).isReady, true);
  assert.equal(checkRetrievalSentence("I stopped for a minute to buy a newspaper.", f).isReady, true);
  assert.equal(checkRetrievalSentence("That table was too heavy for him to move.", f).isReady, true);
  assert.equal(checkRetrievalSentence("Raman doesn't have enough money to buy that bicycle.", f).isReady, true);
  assert.equal(checkRetrievalSentence("Raman doesn't have money enough to buy that bicycle.", f).isReady, false);
  assert.equal(checkRetrievalSentence("Ali is enough old to drive a car.", f).isReady, false);
});

test("g11-3-3 preserves g11-3-2 and Vision 1 retrieval compatibility", () => {
  const g32 = makeField("prev", "g11-3-2-linking-verb");
  assert.equal(checkRetrievalSentence("My mother seemed tired after work.", g32).isReady, true);
  const v1 = makeField("v1", "present-simple");
  assert.equal(checkRetrievalSentence("She studies English every day.", v1).isReady, true);
});

test("Step 1 shared files stay strictly under line caps and Pure TS", () => {
  const root = path.resolve(process.cwd(), "src/lib/grammar-practice");
  const caps: Array<[string, number]> = [
    ["module-types.ts", 110],
    ["retrieval-target-types.ts", 35],
    ["retrieval-dispatch.ts", 45],
    ["retrieval-grade-11.ts", 35],
    ["infinitive-with-to.ts", 135],
    ["retrieval-infinitive.ts", 155],
    ["__tests__/infinitive-retrieval.test.ts", 165],
  ];
  for (const [rel, max] of caps) {
    const src = fs.readFileSync(path.join(root, rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (max ${max})`);
    if (!rel.startsWith("__tests__/")) {
      assert.doesNotMatch(src, /from ["']react["']|window\.|document\./);
    }
  }
});
