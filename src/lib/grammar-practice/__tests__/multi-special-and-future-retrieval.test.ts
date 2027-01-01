import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { checkRetrievalSentence } from "../retrieval-checker";
import {
  advancePracticeQueue,
  advanceSpecialCaseStep,
  checkCompletionCriteria,
  completeDiagnosticPhase,
  createPracticeSession,
  getActiveSpecialCase,
  getTopicSpecialCases,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_R1_TOPIC } from "../topics/v1-r1";
import { V1_R2_TOPIC } from "../topics/v1-r2";
import type { GrammarPracticeTopic, RetrievalPromptField, SpecialCaseModule } from "../types";

function makeMiniCycle(id: string, diagAnswer: string, consAnswer: string): SpecialCaseModule {
  return {
    id,
    titleFa: `چرخه ${id}`,
    sourceRefFa: "منبع آزمایشی",
    generalRuleFa: "قاعده عمومی",
    specialConditionFa: "شرط ویژه",
    comparisons: [{ generalEn: "A", specialEn: "B", noteFa: "نکته", origin: "textbook" }],
    diagnosticItem: {
      id: `${id}-diag`,
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Test ___",
      acceptedAnswers: [diagAnswer],
      correctReasonFa: "درست",
      fullSentenceEn: `Test ${diagAnswer}`,
    },
    focusedHintFa: "راهنمای متمرکز",
    consolidationItems: [
      {
        id: `${id}-cons`,
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Fresh ___",
        acceptedAnswers: [consAnswer],
        correctReasonFa: "درست",
        fullSentenceEn: `Fresh ${consAnswer}`,
      },
    ],
  };
}

test("multi-special-case transitions sequentially through all cycles before marking passed", () => {
  const twoCycleTopic: GrammarPracticeTopic = {
    ...V1_R2_TOPIC,
    lessonId: "mock-two-sc",
    specialCase: undefined,
    specialCases: [
      makeMiniCycle("sc-1", "leaves", "begins"),
      makeMiniCycle("sc-2", "will send", "am going to wash"),
    ],
    items: V1_R2_TOPIC.items.slice(0, 2),
    completionRule: { minCorrect: 2, minDistinctFormats: 1, requireSpecialCase: true },
  };

  assert.equal(getTopicSpecialCases(twoCycleTopic).length, 2);
  let s = completeDiagnosticPhase(createPracticeSession(twoCycleTopic));
  s = submitPracticeAnswer(s, twoCycleTopic, { rawInput: "played", selectedOptionIndex: 0 });
  s = advancePracticeQueue(s, twoCycleTopic);
  s = submitPracticeAnswer(s, twoCycleTopic, { rawInput: "ate", selectedOptionIndex: 0 });
  s = advancePracticeQueue(s, twoCycleTopic);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, twoCycleTopic)?.id, "sc-1");
  assert.equal(s.specialCase.passed, false);

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, twoCycleTopic);
  s = submitSpecialCaseAnswer(s, twoCycleTopic, { rawInput: "leaves" });
  assert.equal(s.specialCase.step, 6);
  s = submitSpecialCaseAnswer(s, twoCycleTopic, { rawInput: "begins" });

  // After finishing cycle 1, engine moves automatically to cycle 2 and is NOT completed yet
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(s.specialCase.step, 1);
  assert.deepEqual(s.specialCase.passedIds, ["sc-1"]);
  assert.equal(s.specialCase.passed, false);
  assert.equal(checkCompletionCriteria(s, twoCycleTopic).isComplete, false);
  assert.equal(getActiveSpecialCase(s, twoCycleTopic)?.id, "sc-2");

  // Trigger focused hint step 5 in cycle 2, retry, then complete consolidation
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, twoCycleTopic);
  s = submitSpecialCaseAnswer(s, twoCycleTopic, { rawInput: "wrong" });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, twoCycleTopic);
  s = submitSpecialCaseAnswer(s, twoCycleTopic, { rawInput: "will send" });
  s = submitSpecialCaseAnswer(s, twoCycleTopic, { rawInput: "am going to wash" });

  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["sc-1", "sc-2"]);
  assert.equal(s.phase, "completed");
  assert.equal(checkCompletionCriteria(s, twoCycleTopic).isComplete, true);
});

test("single specialCase topics (r1 and r2) remain 100% backward compatible", () => {
  assert.equal(getTopicSpecialCases(V1_R1_TOPIC).length, 1);
  assert.equal(getTopicSpecialCases(V1_R2_TOPIC).length, 1);
  const s1 = createPracticeSession(V1_R1_TOPIC);
  assert.equal(getActiveSpecialCase(s1, V1_R1_TOPIC)?.id, V1_R1_TOPIC.specialCase?.id);
});

test("future-will retrieval checker validates clean sentences and catches will+to/inflected traps", () => {
  const field: RetrievalPromptField = {
    id: "f-will", labelFa: "will", placeholderEn: "", requiredCues: ["tomorrow", "maybe"], targetTense: "future-will",
  };
  assert.equal(checkRetrievalSentence("Maybe I will call my friend tomorrow.", field).isReady, true);
  assert.equal(checkRetrievalSentence("I think he'll bring his notebook soon.", field).isReady, true);
  assert.equal(checkRetrievalSentence("I will to go to Shiraz tomorrow.", field).isReady, false);
  assert.equal(checkRetrievalSentence("She will buying a new bag tomorrow.", field).isReady, false);
  assert.equal(checkRetrievalSentence("He will protects animals next week.", field).isReady, false);
});

test("future-going-to retrieval checker validates plans and catches missing be or missing to", () => {
  const field: RetrievalPromptField = {
    id: "f-gt", labelFa: "going to", placeholderEn: "", requiredCues: ["next week"], targetTense: "future-going-to",
  };
  assert.equal(checkRetrievalSentence("We are going to visit Yazd next week.", field).isReady, true);
  assert.equal(checkRetrievalSentence("I'm going to buy a new book tomorrow.", field).isReady, true);
  assert.equal(checkRetrievalSentence("He be going to buy a car next week.", field).isReady, false);
  assert.equal(checkRetrievalSentence("They going to read the report next week.", field).isReady, false);
  assert.equal(checkRetrievalSentence("We are going read the book next week.", field).isReady, false);
});

test("future-timetable retrieval checker enforces Simple Present without will or going to", () => {
  const field: RetrievalPromptField = {
    id: "f-tt", labelFa: "timetable", placeholderEn: "", requiredCues: ["tomorrow", "at"], targetTense: "future-timetable",
  };
  assert.equal(checkRetrievalSentence("My train leaves at 7:00 tomorrow morning.", field).isReady, true);
  assert.equal(checkRetrievalSentence("The movie begins at 8:30 tonight.", field).isReady, true);
  assert.equal(checkRetrievalSentence("My train will leave at 7:00 tomorrow.", field).isReady, false);
  assert.equal(checkRetrievalSentence("The flight is going to leave at 9:30 tomorrow.", field).isReady, false);
});

test("all Step 1 modified/created files stay strictly <= 190 raw lines", () => {
  const files = [
    "src/lib/grammar-practice/module-types.ts",
    "src/lib/grammar-practice/types.ts",
    "src/lib/grammar-practice/session-types.ts",
    "src/lib/grammar-practice/session-special-case.ts",
    "src/lib/grammar-practice/session-engine.ts",
    "src/lib/grammar-practice/retrieval-future-simple.ts",
    "src/lib/grammar-practice/retrieval-checker.ts",
    "src/lib/grammar-practice/__tests__/multi-special-and-future-retrieval.test.ts",
  ];
  for (const rel of files) {
    const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 190, `${rel} has ${lines} lines (> 190)`);
  }
});
