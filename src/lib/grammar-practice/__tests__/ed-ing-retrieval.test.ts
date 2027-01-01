import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  detectAdverbAfterLinkingVerb,
  detectHumanWithIngAdjective,
  detectNonBeLinkingWithAdjective,
  detectThingWithEdAdjective,
  ED_ING_LEXICON,
  findEdIngMatches,
  LINKING_VERBS_15,
} from "../ed-ing-adjectives";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const mkField = (id: string, labelFa: string, targetTense: RetrievalPromptField["targetTense"]): RetrievalPromptField => ({
  id, labelFa, placeholderEn: "", requiredCues: [], targetTense,
});

const CONTRAST_FIELD = mkField("g11-3-2-ret-contrast", "تقابل -ed و -ing", "g11-3-2-ed-ing-contrast");
const HUMAN_ING_FIELD = mkField("g11-3-2-ret-human-ing", "استثنای انسان با -ing", "g11-3-2-human-ing");
const LINKING_FIELD = mkField("g11-3-2-ret-linking", "افعال ربطی بدون -ly", "g11-3-2-linking-verb");

test("ed-ing-adjectives exposes all 18 source verbs, all 15 linking verbs, and pure structural detectors", () => {
  assert.equal(ED_ING_LEXICON.length, 18);
  assert.equal(LINKING_VERBS_15.length, 15);
  assert.deepEqual(
    ED_ING_LEXICON.map((e) => e.base),
    ["amuse", "annoy", "tire", "bore", "comfort", "confuse", "convince", "depress", "disappoint",
      "embarrass", "encourage", "excite", "frighten", "interest", "satisfy", "shock", "surprise", "worry"],
  );

  const slip = findEdIngMatches("I am worryed because the film is boreing.");
  assert.equal(slip.spellingSlips.length, 2);
  assert.equal(findEdIngMatches("This lesson is more boringer.").hasBrokenComparative, true);

  assert.equal(detectAdverbAfterLinkingVerb("My mother seemed tiredly after work."), "tiredly");
  assert.equal(detectAdverbAfterLinkingVerb("The weather became very coldly last week."), "coldly");
  assert.equal(detectAdverbAfterLinkingVerb("We got amusedly by the film."), "amusedly");
  assert.equal(detectAdverbAfterLinkingVerb("We got amused because it was really amusing."), null);

  assert.deepEqual(detectNonBeLinkingWithAdjective("My mother seemed tired."), { verb: "seemed", adjective: "tired" });
  assert.deepEqual(detectNonBeLinkingWithAdjective("The weather became very cold last week."), { verb: "became", adjective: "cold" });
  assert.equal(detectHumanWithIngAdjective("My brother is an interesting person."), true);
  assert.equal(detectHumanWithIngAdjective("He is a boring speaker."), true);
  assert.equal(detectHumanWithIngAdjective("The movie is boring."), false);
  assert.equal(detectThingWithEdAdjective("The movie was bored."), true);
  assert.equal(detectThingWithEdAdjective("The children are excited because the cartoon is exciting."), false);
});

test("g11-3-2-ed-ing-contrast passes valid textbook contrast and flags thing-with-ed, morph slips, and missing linking verb", () => {
  assert.equal(checkRetrievalSentence("The children are excited because the cartoon is exciting.", CONTRAST_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("The computer had confusing instructions so we became confused.", CONTRAST_FIELD).isReady, true);

  const thingEd = checkRetrievalSentence("The movie was bored and I was boring.", CONTRAST_FIELD);
  assert.equal(thingEd.isReady, false);
  assert.equal(thingEd.checks[1].passed, false);

  const morphSlip = checkRetrievalSentence("I am worryed because the news is shocking.", CONTRAST_FIELD);
  assert.equal(morphSlip.isReady, false);
  assert.equal(morphSlip.checks[0].passed, false);
  assert.match(morphSlip.checks[0].feedbackFa, /worried/);

  const noVerb = checkRetrievalSentence("The story exciting and Ali excited.", CONTRAST_FIELD);
  assert.equal(noVerb.isReady, false);
  assert.equal(noVerb.checks[2].passed, false);
});

test("g11-3-2-human-ing passes human -ing exception and rejects non-human or adverb -ly traps", () => {
  assert.equal(checkRetrievalSentence("My brother is an interesting person.", HUMAN_ING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Mr. Karimi is a boring speaker.", HUMAN_ING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Our teacher seems very encouraging.", HUMAN_ING_FIELD).isReady, true);

  const humanEdOnly = checkRetrievalSentence("My brother is an interested person.", HUMAN_ING_FIELD);
  assert.equal(humanEdOnly.isReady, false);
  assert.equal(humanEdOnly.checks[1].passed, false);

  const nonHuman = checkRetrievalSentence("The cartoon is very exciting.", HUMAN_ING_FIELD);
  assert.equal(nonHuman.isReady, false);
  assert.equal(nonHuman.checks[0].passed, false);

  const withLy = checkRetrievalSentence("My brother seems interestingly.", HUMAN_ING_FIELD);
  assert.equal(withLy.isReady, false);
  assert.equal(withLy.checks[2].passed, false);
});

test("g11-3-2-linking-verb passes all non-be linking verbs with adjectives and rejects -ly adverbs", () => {
  assert.equal(checkRetrievalSentence("My mother seemed tired after cleaning the rooms.", LINKING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("The weather became very cold last week.", LINKING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("We got amused by the film because it was really amusing.", LINKING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("She felt embarrassed when she forgot his name.", LINKING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("The soup smells delicious and tastes fresh.", LINKING_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("Everyone remained calm and stayed quiet.", LINKING_FIELD).isReady, true);

  const tiredly = checkRetrievalSentence("My mother seemed tiredly after cleaning the rooms.", LINKING_FIELD);
  assert.equal(tiredly.isReady, false);
  assert.equal(tiredly.checks[1].passed, false);
  assert.match(tiredly.checks[1].feedbackFa, /tiredly/);

  const coldly = checkRetrievalSentence("The weather became very coldly last week.", LINKING_FIELD);
  assert.equal(coldly.isReady, false);
  assert.equal(coldly.checks[1].passed, false);

  const beOnly = checkRetrievalSentence("My mother was tired after cleaning the rooms.", LINKING_FIELD);
  assert.equal(beOnly.isReady, false);
  assert.equal(beOnly.checks[0].passed, false);
});

test("checkRetrievalSubmission dispatches all 3 g11-3-2 axes and keeps g11-3-1 and Grade 10 intact", () => {
  const res = checkRetrievalSubmission({
    "g11-3-2-ret-contrast": "The children are excited because the cartoon is exciting.",
    "g11-3-2-ret-human-ing": "My brother is an interesting person.",
    "g11-3-2-ret-linking": "My mother seemed tired after cleaning the rooms.",
  }, [CONTRAST_FIELD, HUMAN_ING_FIELD, LINKING_FIELD]);
  assert.equal(res.every((r) => r.isReady), true);

  const compat = checkRetrievalSubmission({
    c1: "If it rains tomorrow, we will stay at home.",
    c2: "She always studies English in the evening.",
  }, [
    mkField("c1", "g11-3-1", "g11-3-1-basic-swap"),
    mkField("c2", "v1-r1", "present-simple"),
  ]);
  assert.equal(compat.every((r) => r.isReady), true);
});

test("Step 1 g11-3-2 files obey exact raw-line caps and Pure TS boundaries", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 35],
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/ed-ing-adjectives.ts", 130],
    ["src/lib/grammar-practice/retrieval-ed-ing.ts", 155],
    ["src/lib/grammar-practice/__tests__/ed-ing-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
