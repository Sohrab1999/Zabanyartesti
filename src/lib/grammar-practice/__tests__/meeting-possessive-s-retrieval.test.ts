import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  TEXTBOOK_HE_SHE_EXAMPLES,
  TEXTBOOK_MEETING_EXPRESSIONS,
  TEXTBOOK_POSSESSIVE_PAIR,
  detectHeSheTitleClashError,
  detectPluralApostrophePositionError,
  detectPossessivePersianOrderError,
  detectTooMisplacedError,
} from "../meeting-possessive-s";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const RETRIEVAL_FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "g7-2-3-ret-singular",
    labelFa: "ساخت ترکیب مالکیت مفرد جاندار ('s)",
    placeholderEn: "Sara's bag",
    requiredCues: [],
    targetTense: "g7-2-3-singular-possessive-phrase",
  },
  {
    id: "g7-2-3-ret-plural",
    labelFa: "ساخت ترکیب مالکیت جمعِ s-دار (s')",
    placeholderEn: "girls' school",
    requiredCues: [],
    targetTense: "g7-2-3-plural-possessive-phrase",
  },
];

test("TEXTBOOK_HE_SHE_EXAMPLES, meeting expressions, and possessive pair match src/data/grade-7/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((item) => item.id === "g7-2-3");
  assert.ok(lesson, "Expected g7-2-3 in src/data/grade-7/grammar.ts");
  const exBlock = lesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  assert.deepEqual(
    TEXTBOOK_HE_SHE_EXAMPLES,
    exBlock.items.map((item) => ({ en: item.en, fa: item.fa })),
  );
  const textBlock = lesson.blocks.find((b) => b.kind === "text");
  assert.ok(textBlock && textBlock.kind === "text");
  for (const expr of TEXTBOOK_MEETING_EXPRESSIONS) {
    assert.ok(textBlock.text.includes(expr), `Expected '${expr}' in g7-2-3 textbook text block`);
  }
  const noteBlock = lesson.blocks.find((b) => b.kind === "note");
  assert.ok(noteBlock && noteBlock.kind === "note");
  assert.ok(noteBlock.text.includes(TEXTBOOK_POSSESSIVE_PAIR.singular));
  assert.ok(noteBlock.text.includes(TEXTBOOK_POSSESSIVE_PAIR.plural));
});

test("all 4 g7-2-3 error detectors identify target mistakes with zero false positives and normalize smart apostrophes", () => {
  assert.equal(detectPossessivePersianOrderError("name's Ali"), true);
  assert.equal(detectPossessivePersianOrderError("book’s Ali"), true);
  assert.equal(detectPossessivePersianOrderError("class's teachers"), true);
  assert.equal(detectPossessivePersianOrderError("Ali's book"), false);
  assert.equal(detectPossessivePersianOrderError("teachers' class"), false);

  assert.equal(detectPluralApostrophePositionError("students's names"), true);
  assert.equal(detectPluralApostrophePositionError("teachers’s class"), true);
  assert.equal(detectPluralApostrophePositionError("student names'"), true);
  assert.equal(detectPluralApostrophePositionError("students' names"), false);
  assert.equal(detectPluralApostrophePositionError("student's name"), false);

  assert.equal(detectTooMisplacedError("Too nice to meet you."), true);
  assert.equal(detectTooMisplacedError("Nice too meet you."), true);
  assert.equal(detectTooMisplacedError("Nice to meet you, two."), true);
  assert.equal(detectTooMisplacedError("Nice to meet you, too."), false);

  assert.equal(detectHeSheTitleClashError("He is Mrs. Kamali."), true);
  assert.equal(detectHeSheTitleClashError("She is my teacher Mr. Kamali."), true);
  assert.equal(detectHeSheTitleClashError("He is my teacher Mr. Kamali."), false);
  assert.equal(detectHeSheTitleClashError("She is my teacher Mrs. / Ms Kamali."), false);
});

test("g7-2-3 2-part retrieval checker routes via grade-7 dispatcher, separates 's possessive from is contraction, and validates both axes", () => {
  const passRes = checkRetrievalSubmission(
    {
      "g7-2-3-ret-singular": "This is Sara's bag.",
      "g7-2-3-ret-plural": "This is a girls' school.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(passRes.length, 2);
  assert.equal(passRes[0]?.isReady, true);
  assert.equal(passRes[1]?.isReady, true);
  assert.equal(passRes.every((item) => item.checks.length === 3 && item.checks.every((c) => c.passed)), true);

  const passTypo = checkRetrievalSubmission(
    {
      "g7-2-3-ret-singular": "This is Ali’s book.",
      "g7-2-3-ret-plural": "This is a boys’ room.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(passTypo.every((item) => item.isReady), true);

  const contractionAndDoubleS = checkRetrievalSubmission(
    {
      "g7-2-3-ret-singular": "He's a good teacher.",
      "g7-2-3-ret-plural": "This is a girls's school.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(contractionAndDoubleS[0]?.isReady, false);
  assert.equal(contractionAndDoubleS[0]?.checks[0]?.id, "g7-2-3-ret-sg-owner");
  assert.equal(contractionAndDoubleS[1]?.isReady, false);
  assert.equal(contractionAndDoubleS[1]?.checks[1]?.id, "g7-2-3-ret-pl-no-double-s");

  const persianAndSingularInPlural = checkRetrievalSubmission(
    {
      "g7-2-3-ret-singular": "This is bag's Sara.",
      "g7-2-3-ret-plural": "This is a girl's school.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(persianAndSingularInPlural[0]?.isReady, false);
  assert.equal(persianAndSingularInPlural[0]?.checks[0]?.passed, false);
  assert.equal(persianAndSingularInPlural[1]?.isReady, false);
  assert.equal(persianAndSingularInPlural[1]?.checks[0]?.passed, false);

  const emptyRes = checkRetrievalSubmission(
    { "g7-2-3-ret-singular": "", "g7-2-3-ret-plural": "   " },
    RETRIEVAL_FIELDS,
  );
  assert.equal(emptyRes.every((item) => !item.isReady), true);

  const allText = [...passRes, ...contractionAndDoubleS, ...persianAndSingularInPlural, ...emptyRes]
    .flatMap((r) => [r.disclaimerFa, ...r.checks.flatMap((c) => [c.labelFa, c.feedbackFa])])
    .join("\n");
  assert.equal(allText.includes("`"), false, "No raw backticks allowed in Persian retrieval feedback");
});

test("Step 1 g7-2-3 files obey line caps, pure TS isolation, and locked barrel sizes", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/meeting-possessive-s.ts", 145],
    ["src/lib/grammar-practice/retrieval-meeting-possessive-s.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/__tests__/meeting-possessive-s-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false, `${rel} must be pure TS`);
    }
  }
});
