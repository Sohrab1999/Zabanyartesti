import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { evaluatePracticeAnswer } from "../evaluator";
import {
  getGrammarPracticeTopic,
  hasGrammarPracticeTopic,
  listRegisteredPracticeTopicKeys,
} from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation,
  advancePracticeQueue,
  advanceSpecialCaseStep,
  answerDiagnosticItem,
  completeDiagnosticPhase,
  createPracticeSession,
  findPracticeItemById,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_R2_TOPIC } from "../topics/v1-r2";

test("registry resolves vision-one:r2 alongside vision-one:r1 and keeps unregistered topics isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "r2"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "r2"), V1_R2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.includes("vision-one:r1") && keys.includes("vision-one:r2"));
});

test("all 3 r2 textbook examples match source verbatim and clarify some in question 3", () => {
  const textbook = V1_R2_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_R2_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    [
      "I played football in the park yesterday.",
      "We ate a good dinner at this restaurant last night.",
      "Did she drink some milk last night?",
    ],
  );
  assert.ok(textbook[2]!.noteFa?.includes("some") && textbook[2]!.noteFa?.includes("g9-1-3"));
  assert.equal(supplementary.length, 3);
});

test("all 5 r2 error codes fire accurately, equivalents pass, and spelling stays separate", () => {
  const rules = V1_R2_TOPIC.errorTaxonomy;
  const q1 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-q1")!;
  const q2 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-q2")!;
  const q3 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-q3")!;
  const q4 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-q4")!;
  const q5 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-q5")!;
  const ref2 = findPracticeItemById(V1_R2_TOPIC, "v1-r2-ref-2")!;

  assert.equal(
    evaluatePracticeAnswer({ item: q1, rawInput: "play", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode,
    "r2-present-instead-of-past",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q2, rawInput: "eated", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode,
    "r2-regularized-irregular",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q3, rawInput: "didn't went", topicErrorRules: rules }).errorCode,
    "r2-past-after-did",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q3, rawInput: "did not go", topicErrorRules: rules }).status,
    "correct",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q3, rawInput: "didn't go", topicErrorRules: rules }).status,
    "correct",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q3, rawInput: "didnt go", topicErrorRules: rules }).status,
    "spelling-mistake",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q4, rawInput: "drnk", topicErrorRules: rules }).status,
    "spelling-mistake",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q4, rawInput: "drank", topicErrorRules: rules }).errorCode,
    "r2-past-after-did",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q5, rawInput: "didn't was", topicErrorRules: rules }).errorCode,
    "r2-did-with-be",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q5, rawInput: "weren't", topicErrorRules: rules }).errorCode,
    "r2-was-were-agreement",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q5, rawInput: "was not", topicErrorRules: rules }).status,
    "correct",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: ref2, rawInput: "buyed", topicErrorRules: rules }).errorCode,
    "r2-regularized-irregular",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q5, rawInput: "random xyz", topicErrorRules: rules }).status,
    "ambiguous",
  );
});

test("end-to-end vision-one:r2 session exercises remediation, 3 formats, 6-step was/were cycle, and 3-sentence retrieval", () => {
  let s = createPracticeSession(V1_R2_TOPIC);
  s = answerDiagnosticItem(s, "r2-diag-1", 0);
  s = answerDiagnosticItem(s, "r2-diag-2", 0);
  s = completeDiagnosticPhase(s);
  assert.equal(s.phase, "practice");

  // Q1 & Q2 (MCQ)
  s = submitPracticeAnswer(s, V1_R2_TOPIC, { rawInput: "played", selectedOptionIndex: 0 });
  s = advancePracticeQueue(s, V1_R2_TOPIC);
  s = submitPracticeAnswer(s, V1_R2_TOPIC, { rawInput: "ate", selectedOptionIndex: 0 });
  s = advancePracticeQueue(s, V1_R2_TOPIC);

  // Q3: 2 consecutive r2-past-after-did errors -> Remediation with verbs link + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_R2_TOPIC, { rawInput: "didn't went" });
  s = submitPracticeAnswer(s, V1_R2_TOPIC, { rawInput: "did not went" });
  assert.equal(s.phase, "remediation");
  assert.equal(V1_R2_TOPIC.remediation.referenceAction?.viewId, "verbs");
  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");

  // Solve reinforcement + remaining core items dynamically
  const answersById: Record<string, string> = {
    "v1-r2-ref-1": "Did",
    "v1-r2-ref-2": "bought",
    "v1-r2-q3": "didn't go",
    "v1-r2-q4": "drink",
    "v1-r2-q5": "wasn't",
    "v1-r2-q6": "Were you tired last night?",
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_R2_TOPIC, { rawInput: answersById[id]! });
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_R2_TOPIC);
  }

  // 6-step special case: was/were vs did (including step 5 focused hint on "Did")
  assert.equal(s.phase, "special-case");
  s = advanceSpecialCaseStep(s, V1_R2_TOPIC); // 1 -> 2
  s = advanceSpecialCaseStep(s, V1_R2_TOPIC); // 2 -> 3
  s = advanceSpecialCaseStep(s, V1_R2_TOPIC); // 3 -> 4
  s = submitSpecialCaseAnswer(s, V1_R2_TOPIC, { rawInput: "Did" });
  assert.equal(s.specialCase?.step, 5);
  s = advanceSpecialCaseStep(s, V1_R2_TOPIC); // 5 -> 4
  s = submitSpecialCaseAnswer(s, V1_R2_TOPIC, { rawInput: "Were" });
  assert.equal(s.specialCase?.step, 6);
  s = submitSpecialCaseAnswer(s, V1_R2_TOPIC, { rawInput: "wasn't" });
  s = submitSpecialCaseAnswer(s, V1_R2_TOPIC, { rawInput: "didn't eat" });
  assert.equal(s.phase, "completed");

  const ret = checkRetrievalSubmission(
    {
      "r2-ret-aff": "I bought a new book yesterday.",
      "r2-ret-neg": "She didn't eat pizza last night.",
      "r2-ret-q": "Did you go to the park yesterday?",
    },
    V1_R2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all v1-r2 topic files strictly obey <= 190 raw lines ceiling", () => {
  const topicsDir = path.join(process.cwd(), "src/lib/grammar-practice/topics");
  for (const name of fs.readdirSync(topicsDir).filter((n) => n.startsWith("v1-r2"))) {
    const lines = fs.readFileSync(path.join(topicsDir, name), "utf8").split("\n").length;
    assert.ok(lines <= 190, `${name} has ${lines} lines (exceeds 190 ceiling)`);
  }
});
