import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { evaluatePracticeAnswer } from "../evaluator";
import {
  getGrammarPracticeTopic,
  hasGrammarPracticeTopic,
  listRegisteredPracticeTopicKeys,
} from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  advancePracticeQueue,
  advanceSpecialCaseStep,
  answerDiagnosticItem,
  completeDiagnosticPhase,
  createPracticeSession,
  findPracticeItemById,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_R1_TOPIC } from "../topics/v1-r1";

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTsFiles(full));
    else if (entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

test("registry resolves vision-one:r1 and isolates unregistered topics", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "r1"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "r1"), V1_R1_TOPIC);
  assert.equal(getGrammarPracticeTopic("collocations", "colloc-g-4"), undefined);
  assert.ok(listRegisteredPracticeTopicKeys().includes("vision-one:r1"));
});

test("all 3 textbook examples match source verbatim and are separated from supplementary examples", () => {
  const textbook = V1_R1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_R1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    [
      "He plays football in the park each day.",
      "They are eating dinner right now.",
      "Does she usually eat pizza for lunch?",
    ],
  );
  assert.ok(supplementary.length >= 2);
  for (const item of V1_R1_TOPIC.items) {
    if (item.transferItemId) {
      assert.ok(findPracticeItemById(V1_R1_TOPIC, item.transferItemId), `missing ${item.transferItemId}`);
    }
  }
  for (const refId of V1_R1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_R1_TOPIC, refId), `missing ${refId}`);
  }
});

test("all 6 r1 error codes fire accurately on real items and equivalent answers are accepted", () => {
  const byId = (id: string) => findPracticeItemById(V1_R1_TOPIC, id)!;
  const rules = V1_R1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);

  // 1. r1-tense-confusion
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q1"), rawInput: "is playing", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode,
    "r1-tense-confusion",
  );
  // 2. r1-missing-third-person-s
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q1"), rawInput: "play", selectedOptionIndex: 2, topicErrorRules: rules }).errorCode,
    "r1-missing-third-person-s",
  );
  // 3. r1-double-inflection-with-does
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q3"), rawInput: "doesn't drinks", topicErrorRules: rules }).errorCode,
    "r1-double-inflection-with-does",
  );
  // 4. r1-missing-be-in-continuous
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q4"), rawInput: "coming", topicErrorRules: rules }).errorCode,
    "r1-missing-be-in-continuous",
  );
  // 5. r1-wrong-be-agreement
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q2"), rawInput: "is eating", selectedOptionIndex: 3, topicErrorRules: rules }).errorCode,
    "r1-wrong-be-agreement",
  );
  // 6. r1-freq-adverb-order
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-sc-diag"), rawInput: "Sara always is on time.", topicErrorRules: rules }).errorCode,
    "r1-freq-adverb-order",
  );

  // Contraction, full form, and BOTH at present / at the present equivalence
  assert.equal(evaluatePracticeAnswer({ item: byId("v1-r1-q3"), rawInput: "does not drink" }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: byId("v1-r1-q3"), rawInput: "doesn’t drink" }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: byId("v1-r1-q4"), rawInput: "'s coming" }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: byId("v1-r1-q5"), rawInput: "are working at present" }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: byId("v1-r1-q5"), rawInput: "are working at the present" }).status, "correct");
  assert.equal(
    evaluatePracticeAnswer({ item: byId("v1-r1-q6"), rawInput: "Does she usually eat pizza for lunch?" }).status,
    "correct",
  );
});

test("end-to-end vision-one:r1 session reaches completed across 3 formats and 6-step special case", () => {
  let s = createPracticeSession(V1_R1_TOPIC);
  s = answerDiagnosticItem(s, "r1-diag-1", 0);
  s = answerDiagnosticItem(s, "r1-diag-2", 0);
  s = completeDiagnosticPhase(s);

  const answers = [
    { rawInput: "plays", selectedOptionIndex: 0 },
    { rawInput: "are eating", selectedOptionIndex: 0 },
    { rawInput: "doesn't drink" },
    { rawInput: "is coming" },
    { rawInput: "are working at the present" },
    { rawInput: "Does she usually eat pizza for lunch?" },
  ];
  for (const ans of answers) {
    s = advancePracticeQueue(submitPracticeAnswer(s, V1_R1_TOPIC, ans), V1_R1_TOPIC);
  }
  assert.equal(s.phase, "special-case");
  s = advanceSpecialCaseStep(advanceSpecialCaseStep(advanceSpecialCaseStep(s, V1_R1_TOPIC), V1_R1_TOPIC), V1_R1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_R1_TOPIC, { rawInput: "Sara is always on time." });
  assert.equal(s.specialCase.step, 6);
  s = submitSpecialCaseAnswer(s, V1_R1_TOPIC, { rawInput: "They are never absent." });
  s = submitSpecialCaseAnswer(s, V1_R1_TOPIC, { rawInput: "usually eat" });
  assert.equal(s.phase, "completed");

  const retrieval = checkRetrievalSubmission(
    {
      "r1-ret-habit": "I usually visit my cousin on Fridays.",
      "r1-ret-moment": "I am reviewing grammar at the present.",
    },
    V1_R1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(retrieval.every((r) => r.isReady), true);
});

test("every file under src/lib/grammar-practice/ obeys <= 190 raw lines and zero React/DOM imports", () => {
  const root = path.resolve(process.cwd(), "src/lib/grammar-practice");
  const allFiles = collectTsFiles(root);
  assert.ok(allFiles.length >= 15);
  for (const fullPath of allFiles) {
    const rel = path.relative(root, fullPath);
    const raw = fs.readFileSync(fullPath, "utf8");
    const lines = raw.split(/\r?\n/).length;
    assert.ok(lines <= 190, `${rel} has ${lines} lines (exceeds 190 ceiling)`);
    const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.ok(!/from\s+["']react["']/.test(codeOnly), `${rel} must not import react`);
    if (!rel.startsWith("__tests__")) {
      assert.ok(!/\b(window|document|localStorage)\b/.test(codeOnly), `${rel} must not touch DOM APIs`);
    }
  }
});
