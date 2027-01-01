import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_WHO_CAN_EXAMPLES,
  detectInflectedVerbAfterCan,
  detectWhoKeepsSubjectError,
  detectWhoVsWhatPersonError,
} from "../who-and-can";

const FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "g7-2-2-ret-who",
    labelFa: "سؤال توانایی با Who",
    placeholderEn: "Who can speak English?",
    requiredCues: [],
    targetTense: "g7-2-2-who-ability-question",
  },
  {
    id: "g7-2-2-ret-can",
    labelFa: "جملهٔ خبری توانایی با can",
    placeholderEn: "She can speak English.",
    requiredCues: [],
    targetTense: "g7-2-2-can-ability-statement",
  },
];

test("TEXTBOOK_WHO_CAN_EXAMPLES match page 54 examples in src/data/grade-7/grammar.ts verbatim", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-2");
  assert.ok(sourceLesson, "Expected g7-2-2 in src/data/grade-7/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples");
  assert.deepEqual(
    examplesBlock.items.map((item) => ({ en: item.en, fa: item.fa })),
    TEXTBOOK_WHO_CAN_EXAMPLES,
  );
});

test("g7-2-2 error detectors accurately catch all 3 error patterns without false positives", () => {
  // 1. Who vs What
  assert.equal(detectWhoVsWhatPersonError("What is a doctor?"), true);
  assert.equal(detectWhoVsWhatPersonError("What is your English teacher?"), true);
  assert.equal(detectWhoVsWhatPersonError("What can speak English?"), true);
  assert.equal(detectWhoVsWhatPersonError("Who is a doctor?"), false);
  assert.equal(detectWhoVsWhatPersonError("What is this?"), false);

  // 2. Who keeps subject
  assert.equal(detectWhoKeepsSubjectError("Who Hani is a doctor?"), true);
  assert.equal(detectWhoKeepsSubjectError("Who Reza can draw well?"), true);
  assert.equal(detectWhoKeepsSubjectError("Who Mrs. Karimi is our teacher?"), true);
  assert.equal(detectWhoKeepsSubjectError("Who is Hani a doctor?"), true);
  assert.equal(detectWhoKeepsSubjectError("Who is a doctor?"), false);
  assert.equal(detectWhoKeepsSubjectError("Who can speak English?"), false);
  assert.equal(detectWhoKeepsSubjectError("Who is that boy?"), false);

  // 3. Inflected verb after can (-s, -ing, to, past, be/does)
  assert.equal(detectInflectedVerbAfterCan("Saro can plays football."), true);
  assert.equal(detectInflectedVerbAfterCan("He can to swim."), true);
  assert.equal(detectInflectedVerbAfterCan("He can swimming."), true);
  assert.equal(detectInflectedVerbAfterCan("Mina can rides a bike."), true);
  assert.equal(detectInflectedVerbAfterCan("Saro can play football."), false);
  assert.equal(detectInflectedVerbAfterCan("I can sing well."), false);
  assert.equal(detectInflectedVerbAfterCan("She can speak English."), false);
});

test("grade-7 retrieval dispatcher evaluates both g7-2-2 retrieval fields with zero raw backticks", () => {
  const ready = checkRetrievalSubmission(
    {
      "g7-2-2-ret-who": "Who can speak English?",
      "g7-2-2-ret-can": "She can speak English.",
    },
    FIELDS,
  );
  assert.equal(ready.length, 2);
  assert.equal(ready[0]?.isReady, true);
  assert.equal(ready[1]?.isReady, true);
  assert.equal(ready[0]?.checks.length, 3);
  assert.equal(ready[1]?.checks.length, 3);
  assert.equal(JSON.stringify(ready).includes("`"), false);

  const keptSubj = checkRetrievalSubmission(
    {
      "g7-2-2-ret-who": "Who Reza can speak English?",
      "g7-2-2-ret-can": "Saro can to play football.",
    },
    FIELDS,
  );
  assert.equal(keptSubj[0]?.isReady, false);
  assert.equal(keptSubj[0]?.checks[0]?.passed, false);
  assert.equal(keptSubj[1]?.isReady, false);
  assert.equal(keptSubj[1]?.checks[1]?.passed, false);

  const inflectedWho = checkRetrievalSubmission(
    {
      "g7-2-2-ret-who": "Who can speaks English?",
      "g7-2-2-ret-can": "I can swim.",
    },
    FIELDS,
  );
  assert.equal(inflectedWho[0]?.isReady, false);
  assert.equal(inflectedWho[0]?.checks[1]?.passed, false);
  assert.equal(inflectedWho[1]?.isReady, true);

  const empty = checkRetrievalSubmission({ "g7-2-2-ret-who": "", "g7-2-2-ret-can": "   " }, FIELDS);
  assert.equal(empty[0]?.isReady, false);
  assert.equal(empty[1]?.isReady, false);
});

test("Step 1 g7-2-2 domain files obey line caps, locked barrel caps, and pure TS isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/who-and-can.ts", 145],
    ["src/lib/grammar-practice/retrieval-who-and-can.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/who-and-can-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.doesNotMatch(content, /from\s+["']react["']|\bwindow\.|\bdocument\./, `${rel} must be pure TS`);
    }
  }
});
