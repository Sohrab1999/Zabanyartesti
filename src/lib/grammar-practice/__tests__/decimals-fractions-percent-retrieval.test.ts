import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  analyzeDecimalReading,
  analyzeFractionReading,
  analyzePercentReading,
  detectDecimalWholeNumberError,
  detectFractionBothCardinalError,
  detectPercentBeforeNumberError,
  TEXTBOOK_DECIMAL_EXAMPLE,
  TEXTBOOK_FRACTION_ROWS,
  TEXTBOOK_PERCENT_ROWS,
} from "../decimals-fractions-percent";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const G7_3_2_FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "g7-3-2-ret-decimal",
    labelFa: "۱. خوانش عدد اعشاری جدید به حروف انگلیسی:",
    placeholderEn: "one point zero eight",
    requiredCues: [],
    targetTense: "g7-3-2-decimal-reading",
  },
  {
    id: "g7-3-2-ret-fraction",
    labelFa: "۲. خوانش یک کسر در عبارت کوتاه انگلیسی:",
    placeholderEn: "It is one third.",
    requiredCues: [],
    targetTense: "g7-3-2-fraction-reading",
  },
  {
    id: "g7-3-2-ret-percent",
    labelFa: "۳. خوانش یک درصد در عبارت کوتاه انگلیسی:",
    placeholderEn: "It is seventy-five percent.",
    requiredCues: [],
    targetTense: "g7-3-2-percent-reading",
  },
];

test("Step 1: textbook constants mirror pages 61-62 and 3 error detectors catch all traps", () => {
  assert.equal(TEXTBOOK_DECIMAL_EXAMPLE.en, "0.05 = naught point zero five / point oh five");
  assert.equal(TEXTBOOK_FRACTION_ROWS.length, 4);
  assert.equal(TEXTBOOK_PERCENT_ROWS.length, 5);

  for (const bad of ["two point fourteen", "zero point fifty", "thirty-six point twenty-five percent", "two comma one four"]) {
    assert.equal(detectDecimalWholeNumberError(bad), true, `Should detect decimal error in "${bad}"`);
  }
  for (const ok of ["naught point zero five", "one point zero eight", "thirty-six point two five percent", "two point one four"]) {
    assert.equal(detectDecimalWholeNumberError(ok), false, `Should accept "${ok}"`);
  }

  for (const bad of ["three four", "one three", "five six", "one second", "It is one second."]) {
    assert.equal(detectFractionBothCardinalError(bad), true, `Should detect fraction error in "${bad}"`);
  }
  for (const ok of ["one third", "three fourth", "three fourths", "three quarters", "five sixth", "five sixths", "one half"]) {
    assert.equal(detectFractionBothCardinalError(ok), false, `Should accept fraction "${ok}"`);
  }

  for (const bad of ["percent twenty-five", "percent five", "twenty-five percents", "It is percent seventy-five."]) {
    assert.equal(detectPercentBeforeNumberError(bad), true, `Should detect percent error in "${bad}"`);
  }
  for (const ok of ["five percent", "twenty-five percent", "thirty-six point two five percent", "four hundred percent"]) {
    assert.equal(detectPercentBeforeNumberError(ok), false, `Should accept percent "${ok}"`);
  }
});

test("Step 1: direct analyzers validate standalone & embedded forms including dual fraction acceptance", () => {
  const dec = analyzeDecimalReading("naught point zero five");
  assert.equal(dec.hasPointKeyword && dec.hasIntegerOrLeadingPoint && dec.hasDigitByDigitAfterPoint, true);

  for (const validFrac of ["one third", "three fourth", "three fourths", "three quarters", "five sixth", "five sixths", "one half", "It is three fourths."]) {
    const f = analyzeFractionReading(validFrac);
    assert.equal(f.hasValidNumeratorAndDenominator, true, `Expected valid fraction for "${validFrac}"`);
  }
  assert.equal(analyzeFractionReading("one second").hasOneSecondError, true);
  assert.equal(analyzeFractionReading("one half").isHalfExceptionUsed, true);

  for (const validPct of ["five percent", "seventy-five percent", "thirty-six point two five percent", "four hundred percent"]) {
    const p = analyzePercentReading(validPct);
    assert.equal(p.hasNumberBeforePercent && p.hasPercentKeyword, true, `Expected valid percent for "${validPct}"`);
  }
});

test("Step 1: checkRetrievalSubmission passes 9/9 checks on valid 3-axis g7-3-2 inputs and flags errors", () => {
  const validResults = checkRetrievalSubmission(
    {
      "g7-3-2-ret-decimal": "one point zero eight",
      "g7-3-2-ret-fraction": "It is three fourths.",
      "g7-3-2-ret-percent": "It is seventy-five percent.",
    },
    G7_3_2_FIELDS,
  );
  assert.equal(validResults.length, 3);
  for (const r of validResults) {
    assert.equal(r.isReady, true, `${r.fieldId} should pass all checks`);
    assert.equal(r.checks.length, 3);
    assert.equal(r.checks.every((c) => c.passed), true);
  }

  const badResults = checkRetrievalSubmission(
    {
      "g7-3-2-ret-decimal": "two point fourteen",
      "g7-3-2-ret-fraction": "It is one second.",
      "g7-3-2-ret-percent": "It is percent seventy-five.",
    },
    G7_3_2_FIELDS,
  );
  assert.equal(badResults[0]!.isReady, false);
  assert.equal(badResults[0]!.checks[1]!.passed, false);
  assert.equal(badResults[1]!.isReady, false);
  assert.equal(badResults[1]!.checks[0]!.passed, false);
  assert.equal(badResults[2]!.isReady, false);
  assert.equal(badResults[2]!.checks[1]!.passed, false);
});

test("Step 1: all new/updated Step 1 files respect line caps, pure TS, and zero raw backticks", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/decimals-fractions-percent.ts", 145],
    ["src/lib/grammar-practice/retrieval-decimals-fractions-percent.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/__tests__/decimals-fractions-percent-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const checkerCode = fs.readFileSync(
    path.resolve(process.cwd(), "src/lib/grammar-practice/retrieval-decimals-fractions-percent.ts"),
    "utf8",
  );
  const stringLiterals = checkerCode.match(/"[^"]*"/g) ?? [];
  for (const s of stringLiterals) {
    assert.equal(s.includes("`"), false, `No raw backtick allowed in UI string: ${s}`);
  }
});
