import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  detectForbiddenIfVerb, detectIfClauseQuestion, detectIfClauseTense,
  detectMainClausePattern, splitConditionalSentence,
} from "../conditional-clauses";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const mkField = (id: string, labelFa: string, targetTense: RetrievalPromptField["targetTense"]): RetrievalPromptField => ({
  id, labelFa, placeholderEn: "", requiredCues: ["if"], targetTense,
});

const BASIC_FIELD = mkField("g11-3-1-ret-basic", "الگوی پایه یا جابه‌جایی بندها", "g11-3-1-basic-swap");
const MAIN_VAR_FIELD = mkField("g11-3-1-ret-main-var", "گسترش جواب شرط", "g11-3-1-main-variants");
const IF_Q_FIELD = mkField("g11-3-1-ret-if-q", "گسترش بند if یا سؤالی روی جواب شرط", "g11-3-1-if-variants-question");

test("conditional-clauses splits start/middle if, flags commas, detects Note 6 forbidden verbs, 3 if-tenses, and 5 main patterns", () => {
  const start = splitConditionalSentence("If it rains tomorrow, we will stay at home.");
  assert.deepEqual([start.ifPosition, start.hasCommaAfterInitialIf, start.ifClause, start.mainClause], ["start", true, "it rains tomorrow", "we will stay at home"]);
  const mid = splitConditionalSentence("You will learn a lot if you study more.");
  assert.deepEqual([mid.ifPosition, mid.hasCommaBeforeMiddleIf], ["middle", false]);
  const midComma = splitConditionalSentence("You will learn a lot, if you study more.");
  assert.deepEqual([midComma.ifPosition, midComma.hasCommaBeforeMiddleIf], ["middle", true]);

  assert.equal(detectForbiddenIfVerb("it will rain tomorrow"), "will");
  assert.equal(detectForbiddenIfVerb("he'll call me"), "will");
  assert.equal(detectForbiddenIfVerb("she won't hurry"), "will");
  assert.equal(detectForbiddenIfVerb("you are going to study"), "going-to");
  assert.equal(detectForbiddenIfVerb("he would come"), "would");
  assert.equal(detectForbiddenIfVerb("he was coming"), "was");
  assert.equal(detectForbiddenIfVerb("it rains tomorrow"), null);

  assert.equal(detectIfClauseQuestion("does it rain"), true);
  assert.equal(detectIfClauseQuestion("it rains"), false);

  assert.deepEqual(detectIfClauseTense("you are studying your final exams"), { tense: "present-continuous", missingThirdPersonS: false });
  assert.deepEqual(detectIfClauseTense("he has written the letter"), { tense: "present-perfect", missingThirdPersonS: false });
  assert.deepEqual(detectIfClauseTense("he come here"), { tense: "present-simple", missingThirdPersonS: true });
  assert.equal(detectMainClausePattern("we will stay at home"), "will");
  assert.equal(detectMainClausePattern("you may miss the train"), "modal");
  assert.equal(detectMainClausePattern("he is going to invite us to dinner"), "going-to");
  assert.equal(detectMainClausePattern("tell him that I am not at home"), "imperative");
  assert.equal(detectMainClausePattern("Will you stay home", true), "question");
  assert.equal(detectMainClausePattern("we would stay at home"), "would-or-past");
});

test("g11-3-1-basic-swap accepts start/middle swap and soft main variants, and catches Note 6, -s, would, and comma traps", () => {
  assert.equal(checkRetrievalSentence("If it rains tomorrow, we will stay at home.", BASIC_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("You will learn a lot if you study more.", BASIC_FIELD).isReady, true);
  const softModal = checkRetrievalSentence("If you don't go now, you may miss the train.", BASIC_FIELD);
  assert.equal(softModal.isReady, true);
  assert.match(softModal.checks[1].feedbackFa, /جایگزین مجاز/);

  const willInIf = checkRetrievalSentence("If it will rain tomorrow, we will stay at home.", BASIC_FIELD);
  assert.equal(willInIf.isReady, false);
  assert.equal(willInIf.checks[0].passed, false);
  assert.match(willInIf.checks[0].feedbackFa, /نکتهٔ ۶/);

  const missingS = checkRetrievalSentence("If he come here, I will tell him.", BASIC_FIELD);
  assert.equal(missingS.isReady, false);
  assert.equal(missingS.checks[1].passed, false);
  assert.match(missingS.checks[1].feedbackFa, /-s\/-es/);

  const wouldMain = checkRetrievalSentence("If it rains, we would stay at home.", BASIC_FIELD);
  assert.equal(wouldMain.isReady, false);
  assert.equal(wouldMain.checks[1].passed, false);

  const badComma = checkRetrievalSentence("You will learn a lot, if you study more.", BASIC_FIELD);
  assert.equal(badComma.isReady, false);
  assert.equal(badComma.checks[2].passed, false);
});

test("g11-3-1-main-variants accepts modal, imperative, and be going to, and rejects plain will, would, and was-in-if", () => {
  assert.equal(checkRetrievalSentence("If you don't go now, you may miss the train.", MAIN_VAR_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("If he comes here, tell him that I am not at home.", MAIN_VAR_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("If Raman wins the competition, he is going to invite us to dinner.", MAIN_VAR_FIELD).isReady, true);

  assert.equal(checkRetrievalSentence("If it rains tomorrow, we will stay at home.", MAIN_VAR_FIELD).checks[1].passed, false);
  assert.equal(checkRetrievalSentence("If it rains, we would stay at home.", MAIN_VAR_FIELD).checks[1].passed, false);
  const wasInIf = checkRetrievalSentence("If he was coming, tell him.", MAIN_VAR_FIELD);
  assert.equal(wasInIf.isReady, false);
  assert.equal(wasInIf.checks[0].passed, false);
});

test("g11-3-1-if-variants-question validates Present Continuous/Perfect in if and main-clause questions while rejecting if-questions", () => {
  const cont = checkRetrievalSentence("If you are studying your final exams, you should not use your phone.", IF_Q_FIELD);
  assert.equal(cont.isReady, true);
  assert.match(cont.checks[1].feedbackFa, /حال استمراری/);

  const perf = checkRetrievalSentence("If he has written the letter, I will post it soon.", IF_Q_FIELD);
  assert.equal(perf.isReady, true);
  assert.match(perf.checks[1].feedbackFa, /حال کامل/);

  const qMain = checkRetrievalSentence("Will you stay home if it rains in the afternoon?", IF_Q_FIELD);
  assert.equal(qMain.isReady, true);
  assert.match(qMain.checks[1].feedbackFa, /نکتهٔ ۲/);

  const qNoMark = checkRetrievalSentence("Will you stay home if it rains in the afternoon.", IF_Q_FIELD);
  assert.equal(qNoMark.isReady, false);
  assert.equal(qNoMark.checks[2].passed, false);

  const qInIf = checkRetrievalSentence("If does it rain, will you stay home?", IF_Q_FIELD);
  assert.equal(qInIf.isReady, false);
  assert.equal(qInIf.checks[0].passed, false);
  assert.match(qInIf.checks[0].feedbackFa, /نکتهٔ ۲/);
});

test("checkRetrievalSubmission dispatches all 3 g11-3-1 axes and preserves g11-2-3 and Grade 10 dispatch", () => {
  const res = checkRetrievalSubmission({
    "g11-3-1-ret-basic": "You will learn a lot if you study more.",
    "g11-3-1-ret-main-var": "If Raman wins the competition, he is going to invite us to dinner.",
    "g11-3-1-ret-if-q": "Will you stay home if it rains in the afternoon?",
  }, [BASIC_FIELD, MAIN_VAR_FIELD, IF_Q_FIELD]);
  assert.equal(res.every((r) => r.isReady), true);

  const compat = checkRetrievalSubmission({
    c1: "Fishing and swimming are my favorite hobbies.",
    c2: "She always studies English in the evening.",
  }, [
    mkField("c1", "g11-2-3", "g11-2-3-subject-agreement"),
    mkField("c2", "v1-r1", "present-simple"),
  ]);
  assert.equal(compat.every((r) => r.isReady), true);
});

test("Step 1 g11-3-1 files obey exact raw-line caps and Pure TS boundaries", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 35],
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/conditional-clauses.ts", 115],
    ["src/lib/grammar-practice/retrieval-first-conditional.ts", 165],
    ["src/lib/grammar-practice/__tests__/first-conditional-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
