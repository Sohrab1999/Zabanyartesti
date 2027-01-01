import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  detectDoubleSOnPluralNounError,
  detectReversedOrderInOfOrSError,
  detectUsingOfForPeopleError,
  detectUsingSForInanimateObjectError,
  TEXTBOOK_G9_2_2_GENITIVE_ROWS,
  TEXTBOOK_G9_2_2_OF_EXAMPLES,
  TEXTBOOK_G9_2_2_PLURAL_EXAMPLES,
} from "../possession-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";

test("g9-2-2 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-2-2");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 2);
  assert.equal(lesson.titleFa, "بیان مالکیت انسان و اشیاء");
  assert.equal(lesson.title, "Possession: 's and of");

  const genTable = lesson.blocks[1];
  const ofBlock = lesson.blocks[3];
  if (genTable?.kind === "table" && genTable.rows) {
    assert.deepEqual(TEXTBOOK_G9_2_2_GENITIVE_ROWS.map((r) => [...r]), genTable.rows);
  }
  if (ofBlock?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_2_2_OF_EXAMPLES], ofBlock.items.map((i) => i.en));
  }
  assert.equal(TEXTBOOK_G9_2_2_PLURAL_EXAMPLES.length, 3);
});

test("g9-2-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectUsingSForInanimateObjectError("The table's legs are broken."), true);
  assert.equal(detectUsingSForInanimateObjectError("The class's door is open."), true);
  assert.equal(detectUsingSForInanimateObjectError("The legs of the table are broken."), false);

  assert.equal(detectUsingOfForPeopleError("the book of Ali"), true);
  assert.equal(detectUsingOfForPeopleError("the backpack of my sister"), true);
  assert.equal(detectUsingOfForPeopleError("Ali's book and my sister's backpack"), false);

  assert.equal(detectDoubleSOnPluralNounError("The students's books are here."), true);
  assert.equal(detectDoubleSOnPluralNounError("Dogs's collars"), true);
  assert.equal(detectDoubleSOnPluralNounError("The students' books and Dogs' collars"), false);

  assert.equal(detectReversedOrderInOfOrSError("the table of the legs"), true);
  assert.equal(detectReversedOrderInOfOrSError("collar's dog"), true);
  assert.equal(detectReversedOrderInOfOrSError("the legs of the table and Dog's collar"), false);
});

test("g9-2-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-2-2-ret-gen",
      labelFa: "۱. ترکیب مالکیتی انسان/حیوان مفرد ('s) و جمع (')",
      placeholderEn: "Ali's brother and the students' books",
      requiredCues: [],
      targetTense: "g9-2-2-genitive-pair" as const,
    },
    {
      id: "g9-2-2-ret-of",
      labelFa: "۲. ترکیب مالکیتی شیء به شیء با of",
      placeholderEn: "the windows of the room",
      requiredCues: [],
      targetTense: "g9-2-2-of-object" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-2-2-ret-gen": "Ali's brother and the students' books",
      "g9-2-2-ret-of": "the windows of the room",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-2-2-ret-gen": "the book of Ali and the students's books",
      "g9-2-2-ret-of": "the table's legs",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-2-2 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}possession-g9.ts`, 155],
    [`${gp}retrieval-possession-g9.ts`, 150],
    [`${gp}__tests__/possession-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
