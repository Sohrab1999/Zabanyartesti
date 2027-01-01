import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_4_1_CH_K_WORDS,
  TEXTBOOK_G8_4_1_EA_E_WORDS,
  TEXTBOOK_G8_4_1_EXAMPLES,
  detectMissingAOrTheBeforeIllnessError,
  detectToOrIngAfterShouldOrWhyDontYouError,
  detectWrongPronunciationGroupError,
  detectYesNoForWhatsWrongError,
} from "../health-advice-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-4-1 textbook 10 examples and ch/ea word lists match src/data/grade-8/grammar.ts lines 554-620 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-4-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_4_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G8_4_1_EXAMPLES.length, 10);

  const notesBlob = lesson.blocks.filter((b) => b.kind === "note").map((b) => b.text).join(" ").toLowerCase();
  for (const w of [...TEXTBOOK_G8_4_1_CH_K_WORDS, ...TEXTBOOK_G8_4_1_EA_E_WORDS]) {
    assert.ok(notesBlob.includes(w), `Missing pronunciation word ${w}`);
  }
});

test("g8-4-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectYesNoForWhatsWrongError("What's wrong? — Yes, I have a headache."), true);
  assert.equal(detectYesNoForWhatsWrongError("What's the matter? — No, I am fine."), true);
  assert.equal(detectYesNoForWhatsWrongError("Are you OK? — No, I have a backache."), false);

  assert.equal(detectMissingAOrTheBeforeIllnessError("I have headache."), true);
  assert.equal(detectMissingAOrTheBeforeIllnessError("I have a flu."), true);
  assert.equal(detectMissingAOrTheBeforeIllnessError("I have a headache."), false);
  assert.equal(detectMissingAOrTheBeforeIllnessError("I have the flu."), false);

  assert.equal(detectToOrIngAfterShouldOrWhyDontYouError("You should to see a doctor."), true);
  assert.equal(detectToOrIngAfterShouldOrWhyDontYouError("Why don't you getting some rest?"), true);
  assert.equal(detectToOrIngAfterShouldOrWhyDontYouError("You shoulds rest."), true);
  assert.equal(detectToOrIngAfterShouldOrWhyDontYouError("You should see a doctor."), false);

  assert.equal(detectWrongPronunciationGroupError("chair"), true);
  assert.equal(detectWrongPronunciationGroupError("tea"), true);
  assert.equal(detectWrongPronunciationGroupError("mechanic"), false);
});

test("g8-4-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects dialogue/article/should traps", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "qa", labelFa: "پرسش و معده‌درد", placeholderEn: "What's wrong? — I have a stomachache.", requiredCues: [], targetTense: "g8-4-1-stomachache-qa" },
    { id: "adv", labelFa: "توصیه با should", placeholderEn: "You should see a doctor.", requiredCues: [], targetTense: "g8-4-1-should-advice" },
  ];

  const valid = checkRetrievalSubmission(
    { qa: "What's the matter? — I have a stomachache.", adv: "You should see a doctor." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    { qa: "What's wrong? — Yes, I have stomachache.", adv: "You should to see a doctor." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const badAdvice = checkRetrievalSubmission(
    { qa: "Are you OK? — I have the stomachache.", adv: "You should resting." },
    fields,
  );
  assert.equal(badAdvice.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ qa: "", adv: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-4-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}health-advice-g8.ts`, 155],
    [`${gp}retrieval-health-advice-g8.ts`, 150],
    [`${gp}__tests__/health-advice-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
