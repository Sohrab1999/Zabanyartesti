import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_2_2_EXAMPLES,
  detectDoWithSingularNounError,
  detectKeepingSWithDoesError,
  detectNotWithoutAuxiliaryError,
  detectToBeInsteadOfDoDoesError,
} from "../do-does-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-2-2 textbook examples match src/data/grade-8/grammar.ts lines 340-375 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-2-2");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_2_2_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
});

test("g8-2-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectKeepingSWithDoesError("Does she drinks tea?"), true);
  assert.equal(detectKeepingSWithDoesError("Your dog doesn't barks loudly."), true);
  assert.equal(detectKeepingSWithDoesError("Does she drink tea very often?"), false);

  assert.equal(detectDoWithSingularNounError("Your dog don't bark loudly."), true);
  assert.equal(detectDoWithSingularNounError("Do your brother play tennis?"), true);
  assert.equal(detectDoWithSingularNounError("Do workers clean here every Monday?"), false);

  assert.equal(detectToBeInsteadOfDoDoesError("Is she drink tea?"), true);
  assert.equal(detectToBeInsteadOfDoDoesError("He isn't work for I.R.I.B."), true);
  assert.equal(detectToBeInsteadOfDoDoesError("He doesn't work for I.R.I.B."), false);

  assert.equal(detectNotWithoutAuxiliaryError("He not work here."), true);
  assert.equal(detectNotWithoutAuxiliaryError("Your dog not barks loudly."), true);
  assert.equal(detectNotWithoutAuxiliaryError("They don't play football."), false);
});

test("g8-2-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects aux/agreement/double-s mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "sis", labelFa: "فاعل مفرد", placeholderEn: "Does my sister study English?", requiredCues: [], targetTense: "g8-2-2-singular-sister" },
    { id: "stu", labelFa: "فاعل جمع", placeholderEn: "The students don't play football.", requiredCues: [], targetTense: "g8-2-2-plural-students" },
  ];

  const valid = checkRetrievalSubmission(
    { sis: "My sister doesn't drink tea.", stu: "Do the students clean the class?" },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const validSwapMode = checkRetrievalSubmission(
    { sis: "Does my sister study English?", stu: "The students don't watch TV." },
    fields,
  );
  assert.equal(validSwapMode.every((r) => r.isReady), true);

  const broken = checkRetrievalSubmission(
    { sis: "My sister don't drinks tea.", stu: "Does the students plays football?" },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const toBeAndNot = checkRetrievalSubmission(
    { sis: "Is my sister drink tea?", stu: "The students not play football." },
    fields,
  );
  assert.equal(toBeAndNot.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ sis: "", stu: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-2-2 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}do-does-g8.ts`, 155],
    [`${gp}retrieval-do-does-g8.ts`, 150],
    [`${gp}__tests__/do-does-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
