import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  acknowledgeRemediation,
  advancePracticeQueue,
  advanceSpecialCaseStep,
  answerDiagnosticItem,
  checkCompletionCriteria,
  completeDiagnosticPhase,
  createPracticeSession,
  enterSpecialCasePhase,
  getCurrentPracticeItem,
  recordReasoningLog,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import { buildSessionFixtureTopic } from "./session-fixture";

test("completion requires >= 4 correct items, >= 2 distinct formats, and passing 6-step special case", () => {
  const topic = buildSessionFixtureTopic();
  let s = createPracticeSession(topic);
  assert.equal(s.phase, "diagnostic");
  s = completeDiagnosticPhase(answerDiagnosticItem(s, "d1", 0));
  assert.equal(s.phase, "practice");

  // 3 correct items (< 4) and 1 format -> not complete
  for (const ans of ["plays", "reads", "works"]) {
    s = advancePracticeQueue(submitPracticeAnswer(s, topic, { rawInput: ans }), topic);
  }
  assert.equal(checkCompletionCriteria(s, topic).isComplete, false);

  // 4 correct items all fill-blank (only 1 format) -> NOT complete
  s = advancePracticeQueue(submitPracticeAnswer(s, topic, { rawInput: "studies" }), topic);
  assert.equal(s.correctItemIds.length, 4);
  assert.equal(s.correctFormats.length, 1);
  assert.equal(checkCompletionCriteria(s, topic).isBasePracticeMet, false);

  // 5th item is MCQ -> >= 4 correct & >= 2 distinct formats, still requires specialCase
  s = submitPracticeAnswer(s, topic, { rawInput: "are eating", selectedOptionIndex: 1 });
  assert.equal(checkCompletionCriteria(s, topic).isBasePracticeMet, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, false);

  // Advance into 6-step special-case cycle (1->2->3->4 -> wrong -> 5 -> 4 -> right -> 6 -> pass -> completed)
  s = advancePracticeQueue(s, topic);
  assert.equal(s.phase, "special-case");
  s = advanceSpecialCaseStep(advanceSpecialCaseStep(advanceSpecialCaseStep(s, topic), topic), topic);
  assert.equal(s.specialCase.step, 4);
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "always is", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "is always", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 6);
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "is never" });
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.phase, "completed");
});

test("3 wrong attempts escalate hint 1->2->3 and queue transferItemId; spelling stays neutral", () => {
  const topic = buildSessionFixtureTopic();
  let s = completeDiagnosticPhase(createPracticeSession(topic));

  // Spelling mistake must NOT increment attempts or consecutive errors
  s = submitPracticeAnswer(s, topic, { rawInput: "playz" });
  assert.equal(s.lastFeedback?.status, "spelling-mistake");
  assert.equal(s.currentAttempts, 0);
  assert.deepEqual(s.consecutiveErrorByCode, {});

  s = submitPracticeAnswer(s, topic, { rawInput: "play" });
  assert.equal(s.lastFeedback?.hintLevel, 1);
  assert.equal(s.lastFeedback?.canRetry, true);

  s = submitPracticeAnswer(s, topic, { rawInput: "playing" });
  assert.equal(s.lastFeedback?.hintLevel, 2);
  assert.equal(s.lastFeedback?.canRetry, true);

  s = submitPracticeAnswer(s, topic, { rawInput: "banana" });
  assert.equal(s.lastFeedback?.hintLevel, 3);
  assert.equal(s.lastFeedback?.canRetry, false);
  assert.equal(s.lastFeedback?.revealedAnswerEn, "plays");
  assert.equal(s.queue[s.currentIndex + 1], "tr-1");
});

test("2 consecutive errors on same errorCode triggers remediation and injects 2 reinforcement items", () => {
  const topic = buildSessionFixtureTopic();
  let s = completeDiagnosticPhase(createPracticeSession(topic));

  s = submitPracticeAnswer(s, topic, { rawInput: "play" });
  assert.equal(s.phase, "practice");
  s = submitPracticeAnswer(s, topic, { rawInput: "play" });
  assert.equal(s.phase, "remediation");
  assert.equal(s.remediation.activeErrorCode, "r1-missing-s");
  assert.deepEqual(s.remediation.injectedItemIds, ["ref-1", "ref-2"]);

  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");
  assert.equal(getCurrentPracticeItem(s, topic)?.id, "ref-1");

  // Reasoning/confidence log stays fully decoupled from completion criteria
  const before = checkCompletionCriteria(s, topic);
  s = recordReasoningLog(s, { itemId: "ref-1", selectedCueFa: "فاعل مفرد", confidence: "high" });
  assert.equal(s.reasoningLogs.length, 1);
  assert.deepEqual(checkCompletionCriteria(s, topic), before);
  assert.equal(enterSpecialCasePhase(s, topic).phase, "special-case");
});

test("retrieval-checker validates Present Simple and Present Continuous (including at present / at the present)", () => {
  const [habitField, nowField] = buildSessionFixtureTopic().retrievalPrompt.prompts;
  assert.equal(checkRetrievalSentence("I play football on Fridays.", habitField!).isReady, true);
  assert.equal(checkRetrievalSentence("She doesn't plays football on Fridays.", habitField!).isReady, false);
  assert.equal(checkRetrievalSentence("I am playing football on Fridays.", habitField!).isReady, false);

  assert.equal(checkRetrievalSentence("They are eating dinner at present.", nowField!).isReady, true);
  assert.equal(checkRetrievalSentence("We are doing homework at the present.", nowField!).isReady, true);
  const missingBe = checkRetrievalSentence("They eating dinner right now.", nowField!);
  assert.equal(missingBe.isReady, false);
  assert.ok(missingBe.checks.some((c) => c.id === "be-plus-ing" && !c.passed));

  const batch = checkRetrievalSubmission(
    { habit: "He reads every day.", now: "I'm studying now." },
    [habitField!, nowField!],
  );
  assert.equal(batch.every((r) => r.isReady), true);
});

test("Step 2 files strictly obey <= 190 raw lines ceiling and zero React/DOM dependencies", () => {
  const root = path.resolve(process.cwd(), "src/lib/grammar-practice");
  const files = [
    "session-types.ts",
    "session-feedback.ts",
    "session-special-case.ts",
    "session-engine.ts",
    "retrieval-checker.ts",
    "__tests__/session-fixture.ts",
    "__tests__/session-engine.test.ts",
  ];
  for (const rel of files) {
    const raw = fs.readFileSync(path.join(root, rel), "utf8");
    const lines = raw.split(/\r?\n/).length;
    assert.ok(lines <= 190, `${rel} has ${lines} lines (exceeds 190 ceiling)`);
    const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.ok(!/from\s+["']react["']/.test(codeOnly), `${rel} must not import react`);
    if (!rel.startsWith("__tests__")) {
      assert.ok(!/\b(window|document|localStorage)\b/.test(codeOnly), `${rel} must not reference DOM APIs`);
    }
  }
});
