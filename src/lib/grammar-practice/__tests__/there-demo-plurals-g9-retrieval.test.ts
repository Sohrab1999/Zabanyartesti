import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  detectPluralAdjectiveError,
  detectThereAreWithUncountableError,
  detectWrongDemonstrativeNumberError,
  detectWrongEsOrRadioesError,
  PLURAL_PRONUNCIATION_MAP,
  TEXTBOOK_G9_1_4_DEMONSTRATIVE_EXAMPLES,
  TEXTBOOK_G9_1_4_PLURAL_TABLE_ROWS,
  TEXTBOOK_G9_1_4_THERE_EXAMPLES,
} from "../there-demo-plurals-g9";

test("g9-1-4 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-4");
  assert.ok(lesson);
  assert.equal(lesson.titleFa, "There is/are، صفات اشاره و جمع بستن اسامی");
  assert.equal(lesson.title, "There is / There are, Demonstratives & Plurals");

  const thereExamples = lesson.blocks[2];
  const demoExamples = lesson.blocks[4];
  const pluralTable = lesson.blocks[7];
  assert.equal(thereExamples?.kind, "examples");
  assert.equal(demoExamples?.kind, "examples");
  assert.equal(pluralTable?.kind, "table");

  if (thereExamples?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_1_4_THERE_EXAMPLES], thereExamples.items.map((i) => i.en));
  }
  if (demoExamples?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_1_4_DEMONSTRATIVE_EXAMPLES], demoExamples.items.map((i) => i.en));
  }
  if (pluralTable?.kind === "table" && pluralTable.rows) {
    assert.deepEqual(
      TEXTBOOK_G9_1_4_PLURAL_TABLE_ROWS.map((r) => [...r]),
      pluralTable.rows,
    );
  }
  assert.equal(PLURAL_PRONUNCIATION_MAP.apples, "/z/");
  assert.equal(PLURAL_PRONUNCIATION_MAP.dishes, "/iz/");
  assert.equal(PLURAL_PRONUNCIATION_MAP.radios, "/z/");
});

test("g9-1-4 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectThereAreWithUncountableError("Are there any water in the jug?"), true);
  assert.equal(detectThereAreWithUncountableError("Those money are in my pocket."), true);
  assert.equal(detectThereAreWithUncountableError("Is there any water in the jug?"), false);
  assert.equal(detectThereAreWithUncountableError("Are there fifty books in your library?"), false);

  assert.equal(detectWrongEsOrRadioesError("two radioes and three boxs"), true);
  assert.equal(detectWrongEsOrRadioesError("two watchs on the desk"), true);
  assert.equal(detectWrongEsOrRadioesError("two radios and three boxes"), false);

  assert.equal(detectPluralAdjectiveError("They are two kinds boys."), true);
  assert.equal(detectPluralAdjectiveError("He is a kind boy."), false);
  assert.equal(detectPluralAdjectiveError("They are kind boys."), false);

  assert.equal(detectWrongDemonstrativeNumberError("This boys are here."), true);
  assert.equal(detectWrongDemonstrativeNumberError("Those money is old."), true);
  assert.equal(detectWrongDemonstrativeNumberError("That money is in my pocket."), false);
  assert.equal(detectWrongDemonstrativeNumberError("These boys are my brothers."), false);
});

test("g9-1-4 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-1-4-ret-there",
      labelFa: "۱. دو جمله با There is و There are",
      placeholderEn: "Is there any water in the jug? There are fifty books on the desk.",
      requiredCues: [],
      targetTense: "g9-1-4-there-pair" as const,
    },
    {
      id: "g9-1-4-ret-sounds",
      labelFa: "۲. جمع بستن و تلفظ پایانی",
      placeholderEn: "cats /s/, pens /z/, boxes /iz/",
      requiredCues: [],
      targetTense: "g9-1-4-plural-sounds" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-1-4-ret-there": "There isn't any milk in the glass. There are two radios on the table.",
      "g9-1-4-ret-sounds": "maps /s/, teachers /z/, dishes /iz/",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-1-4-ret-there": "Are there any water in the jug? There are two radioes.",
      "g9-1-4-ret-sounds": "boxs watchs radioes",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-1-4 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}there-demo-plurals-g9.ts`, 155],
    [`${gp}retrieval-there-demo-plurals-g9.ts`, 150],
    [`${gp}__tests__/there-demo-plurals-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
