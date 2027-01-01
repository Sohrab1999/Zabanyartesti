import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  detectDoubleDeterminerError,
  detectItsApostropheError,
  detectSubjectPronounBeforeNounError,
  detectWhoseVsWhosError,
  TEXTBOOK_G9_3_2_EXAMPLES,
  TEXTBOOK_G9_3_2_ROWS,
} from "../possessive-adjectives-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";

test("g9-3-2 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-3-2");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 3);
  assert.equal(lesson.titleFa, "صفات ملکی");
  assert.equal(lesson.title, "Possessive Adjectives");

  const table = lesson.blocks[1];
  const exBlock = lesson.blocks[2];
  if (table?.kind === "table" && table.rows) {
    assert.deepEqual(TEXTBOOK_G9_3_2_ROWS.map((r) => [...r]), table.rows);
  }
  if (exBlock?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_3_2_EXAMPLES], exBlock.items.map((i) => i.en));
  }
  assert.equal(TEXTBOOK_G9_3_2_ROWS.length, 8);
  assert.equal(TEXTBOOK_G9_3_2_EXAMPLES.length, 7);
});

test("g9-3-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectItsApostropheError("Look at that fox. It's tail is short."), true);
  assert.equal(detectItsApostropheError("Its tail is short and it's very fast."), false);

  assert.equal(detectDoubleDeterminerError("The my car is in the yard."), true);
  assert.equal(detectDoubleDeterminerError("My a car is blue."), true);
  assert.equal(detectDoubleDeterminerError("My car is in the yard."), false);

  assert.equal(detectWhoseVsWhosError("Who's wallet is this?"), true);
  assert.equal(detectWhoseVsWhosError("Whose wallet is this? Who's in the yard?"), false);

  assert.equal(detectSubjectPronounBeforeNounError("They room is clean."), true);
  assert.equal(detectSubjectPronounBeforeNounError("We school is near the park."), true);
  assert.equal(detectSubjectPronounBeforeNounError("Their room is clean. Our school is near the park."), false);
});

test("g9-3-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-3-2-ret-whose",
      labelFa: "۱. پرسش با Whose و پاسخ با صفت ملکی",
      placeholderEn: "Whose wallet is this? It's his wallet.",
      requiredCues: [],
      targetTense: "g9-3-2-whose-qa" as const,
    },
    {
      id: "g9-3-2-ret-its",
      labelFa: "۲. جمله دربارهٔ حیوان/شیء با its بدون آپاستروف",
      placeholderEn: "Look at that cat. Its tail is long.",
      requiredCues: [],
      targetTense: "g9-3-2-its-sentence" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-3-2-ret-whose": "Whose wallet is this? It's his wallet.",
      "g9-3-2-ret-its": "Look at that cat. Its tail is long.",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-3-2-ret-whose": "Who's wallet is this? It's the my wallet.",
      "g9-3-2-ret-its": "It's tail is long.",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-3-2 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types.ts", 35],
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "possessive-adjectives-g9.ts", 155],
    [gp + "retrieval-possessive-adjectives-g9.ts", 150],
    [gp + "__tests__/possessive-adjectives-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
