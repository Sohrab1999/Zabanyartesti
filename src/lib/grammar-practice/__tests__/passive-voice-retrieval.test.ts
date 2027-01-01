import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DITRANSITIVE_VERBS_16,
  INTRANSITIVE_VERBS_28,
  PRONOUN_SUBJECT_TO_OBJECT,
  detectByInsteadOfWithInstrument,
  detectIntransitivePassivized,
  detectMissingBeBeingBeen,
  detectPassiveFollowedByVingError,
  detectPassivePronounCaseError,
  detectQuestionMovesTwoAux,
} from "../passive-voice";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const field = (id: string, targetTense: RetrievalPromptField["targetTense"]): RetrievalPromptField => ({
  id, labelFa: id, placeholderEn: "", requiredCues: [], targetTense,
});

test("passive-voice lexicon preserves 28 unique intransitive verbs, excludes transitive 'understand', and has 16 ditransitive verbs", () => {
  assert.equal(INTRANSITIVE_VERBS_28.size, 28);
  assert.equal(INTRANSITIVE_VERBS_28.has("understand"), false);
  assert.equal(INTRANSITIVE_VERBS_28.has("die"), true);
  assert.equal(INTRANSITIVE_VERBS_28.has("happen"), true);
  assert.equal(INTRANSITIVE_VERBS_28.has("occur"), true);
  assert.equal(INTRANSITIVE_VERBS_28.has("take place"), true);
  assert.equal(DITRANSITIVE_VERBS_16.size, 16);
  assert.equal(PRONOUN_SUBJECT_TO_OBJECT.they, "them");
  assert.equal(PRONOUN_SUBJECT_TO_OBJECT.he, "him");
});

test("pure detectors catch all 6 passive error patterns without false positives on valid sentences", () => {
  assert.ok(detectIntransitivePassivized("The accident was happened last night."));
  assert.ok(detectIntransitivePassivized("A strange thing is occurred every year."));
  assert.equal(detectIntransitivePassivized("The lesson was understood easily."), null);
  assert.equal(detectIntransitivePassivized("The accident happened last night."), null);

  assert.ok(detectMissingBeBeingBeen("The room will cleaned tomorrow."));
  assert.ok(detectMissingBeBeingBeen("The coffee was make in the kitchen."));
  assert.equal(detectMissingBeBeingBeen("The room will be cleaned tomorrow."), null);

  assert.ok(detectPassivePronounCaseError("Him was seen in the park yesterday."));
  assert.ok(detectPassivePronounCaseError("The book was written by he."));
  assert.equal(detectPassivePronounCaseError("He was seen in the park by them."), null);

  assert.ok(detectByInsteadOfWithInstrument("The yard was covered by snow."));
  assert.equal(detectByInsteadOfWithInstrument("The yard was covered with snow."), null);

  assert.ok(detectQuestionMovesTwoAux("Have been their names added on this list?"));
  assert.ok(detectQuestionMovesTwoAux("Are being the monkeys studied now?"));
  assert.equal(detectQuestionMovesTwoAux("Have their names just been added on this list?"), null);

  assert.ok(detectPassiveFollowedByVingError("They were forced leaving the class."));
  assert.equal(detectPassiveFollowedByVingError("They were forced to leave the class."), null);
});

test("g12-1-1 3-axis offline retrieval checker validates valid sentences and rejects targeted mistakes", () => {
  const fTense = field("tense", "g12-1-1-tense-passive");
  const fIntrans = field("intrans", "g12-1-1-intransitive-active");
  const fSpec = field("spec", "g12-1-1-special-passive");

  assert.equal(checkRetrievalSentence("The new bridge has been built recently.", fTense).isReady, true);
  assert.equal(checkRetrievalSentence("The dishes are being washed in the kitchen.", fTense).isReady, true);
  assert.equal(checkRetrievalSentence("The report must be finished before Monday.", fTense).isReady, true);
  assert.equal(checkRetrievalSentence("The room will cleaned tomorrow morning.", fTense).isReady, false);
  assert.equal(checkRetrievalSentence("The accident was happened last night.", fTense).isReady, false);

  assert.equal(checkRetrievalSentence("The accident happened near the station last night.", fIntrans).isReady, true);
  assert.equal(checkRetrievalSentence("The ceremony took place in the main hall.", fIntrans).isReady, true);
  assert.equal(checkRetrievalSentence("The accident was happened near the station.", fIntrans).isReady, false);

  assert.equal(checkRetrievalSentence("Have their names just been added on this list?", fSpec).isReady, true);
  assert.equal(checkRetrievalSentence("The yard was covered with snow last winter.", fSpec).isReady, true);
  assert.equal(checkRetrievalSentence("Let the door be opened before class.", fSpec).isReady, true);
  assert.equal(checkRetrievalSentence("By whom was English taught last year?", fSpec).isReady, true);
  assert.equal(checkRetrievalSentence("He is looking forward to being sent to Shiraz.", fSpec).isReady, true);
  assert.equal(checkRetrievalSentence("Have been their names added on this list?", fSpec).isReady, false);
  assert.equal(checkRetrievalSentence("The yard was covered by snow last winter.", fSpec).isReady, false);
  assert.equal(checkRetrievalSentence("They were forced leaving the class quickly.", fSpec).isReady, false);

  const results = checkRetrievalSubmission({
    tense: "The windows are being cleaned right now.",
    intrans: "The earthquake occurred at midnight yesterday.",
    spec: "My father wanted the letter to be posted.",
  }, [fTense, fIntrans, fSpec]);
  assert.equal(results.length, 3);
  assert.equal(results.every((r) => r.isReady), true);
  assert.equal(results.reduce((sum, r) => sum + r.checks.filter((c) => c.passed).length, 0), 9);
});

test("Grade 12 retrieval dispatch keeps Grade 10 & 11 dispatch intact and obeys raw-line caps + pure TS", () => {
  const g11Res = checkRetrievalSentence("The students promised not to make mistakes.", field("g11", "g11-3-3-infinitive-neg-purpose"));
  assert.equal(g11Res.isReady, true);
  const v1Res = checkRetrievalSentence("She speaks English very well.", field("v1", "adverbs-irregular-manner"));
  assert.equal(v1Res.isReady, true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 35],
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 35],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/passive-voice.ts", 155],
    ["src/lib/grammar-practice/retrieval-passive-voice.ts", 165],
    ["src/lib/grammar-practice/__tests__/passive-voice-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
