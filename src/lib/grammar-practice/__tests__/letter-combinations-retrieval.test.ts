import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  analyzeCGhContrastRetrieval,
  analyzeDigraphRetrieval,
  C_SOUND_LEXICON,
  detectChShSwap,
  detectPhSpellingConfusion,
  H_DIGRAPH_EXAMPLES,
  RETRIEVAL_FRESH_WORDS,
  SPECIAL_DIGRAPH_EXAMPLES,
} from "../letter-combinations";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const DIGRAPH_FIELD: RetrievalPromptField = {
  id: "g7-0-2-ret-digraphs",
  labelFa: "۱. شناسایی ترکیب‌های آوایی در teacher، fish، mouth و telephone:",
  placeholderEn: "teacher: ch, fish: sh, mouth: th, telephone: ph",
  requiredCues: [],
  targetTense: "g7-0-2-identify-digraphs",
};

const CONTRAST_FIELD: RetrievalPromptField = {
  id: "g7-0-2-ret-contrast",
  labelFa: "۲. تقابل دو صدای حرف c یا دو جایگاه gh:",
  placeholderEn: "cup has k, ceremony has s, tough has f",
  requiredCues: [],
  targetTense: "g7-0-2-c-gh-contrast",
};

test("letter-combinations constants cover all 18 source table rows, 6 h-digraphs, c/gh lexicon, and guard ghost erratum", () => {
  assert.equal(H_DIGRAPH_EXAMPLES.length, 6);
  assert.equal(SPECIAL_DIGRAPH_EXAMPLES.length, 12);
  assert.equal(H_DIGRAPH_EXAMPLES.length + SPECIAL_DIGRAPH_EXAMPLES.length, 18);
  assert.deepEqual(C_SOUND_LEXICON.hardK, ["cup", "cab", "kid"]);
  assert.deepEqual(C_SOUND_LEXICON.softS, ["ceremony"]);
  assert.deepEqual(RETRIEVAL_FRESH_WORDS.map((w) => `${w.word}:${w.combo}`), [
    "teacher:ch",
    "fish:sh",
    "mouth:th",
    "telephone:ph",
  ]);
  const ghostRow = SPECIAL_DIGRAPH_EXAMPLES.find((e) => e.exampleEn === "ghost");
  assert.ok(ghostRow);
  assert.equal(ghostRow.soundFa.includes("غ"), false, "Must never teach ghost as غ");
});

test("case-insensitive detectors catch ch/sh swaps and ph/f confusions accurately", () => {
  assert.equal(detectChShSwap("SH", "ch"), true);
  assert.equal(detectChShSwap("ch", "sh"), true);
  assert.equal(detectChShSwap("ch", "ch"), false);

  assert.equal(detectPhSpellingConfusion("f"), true);
  assert.equal(detectPhSpellingConfusion("F"), true);
  assert.equal(detectPhSpellingConfusion("p h"), true);
  assert.equal(detectPhSpellingConfusion("p"), true);
  assert.equal(detectPhSpellingConfusion("ph"), false);
  assert.equal(detectPhSpellingConfusion("PH"), false);

  const goodDigraphs = analyzeDigraphRetrieval("Teacher: CH, fish: sh, mouth: th, telephone: PH");
  assert.equal(goodDigraphs.matchedCount, 4);
  assert.equal(goodDigraphs.hasSwappedTeacherFish, false);
  assert.equal(goodDigraphs.hasFForTelephone, false);

  const contrast = analyzeCGhContrastRetrieval("cup has k and ceremony has s like photo");
  assert.equal(contrast.hasCContrast, true);
  assert.equal(contrast.hasExtraSourceCombo, true);
});

test("2-axis offline retrieval dispatches g7-0-2 through grade-7 dispatcher and catches missing/swapped digraphs", () => {
  const ready = checkRetrievalSubmission(
    {
      [DIGRAPH_FIELD.id]: "teacher: ch, fish: sh, mouth: th, telephone: ph",
      [CONTRAST_FIELD.id]: "cup has k, ceremony has s, tough has ph/f",
    },
    [DIGRAPH_FIELD, CONTRAST_FIELD],
  );
  assert.equal(ready.length, 2);
  assert.equal(ready[0]?.isReady, true);
  assert.equal(ready[1]?.isReady, true);
  assert.equal(JSON.stringify(ready).includes("`"), false, "No raw backticks in retrieval feedback");

  const shorthand = checkRetrievalSubmission(
    {
      [DIGRAPH_FIELD.id]: "CH, SH, TH, PH",
      [CONTRAST_FIELD.id]: "ghost vs tough with station",
    },
    [DIGRAPH_FIELD, CONTRAST_FIELD],
  );
  assert.equal(shorthand[0]?.isReady, true);
  assert.equal(shorthand[1]?.isReady, true);

  const swapped = checkRetrievalSubmission(
    { [DIGRAPH_FIELD.id]: "teacher: sh, fish: ch, mouth: th, telephone: ph" },
    [DIGRAPH_FIELD],
  );
  assert.equal(swapped[0]?.isReady, false);
  assert.equal(swapped[0]?.checks.find((c) => c.id === "g7-0-2-ret-ch-sh")?.passed, false);

  const fInsteadOfPh = checkRetrievalSubmission(
    { [DIGRAPH_FIELD.id]: "teacher: ch, fish: sh, mouth: th, telephone: f" },
    [DIGRAPH_FIELD],
  );
  assert.equal(fInsteadOfPh[0]?.isReady, false);
  assert.equal(fInsteadOfPh[0]?.checks.find((c) => c.id === "g7-0-2-ret-th-ph")?.passed, false);

  const missingTh = checkRetrievalSubmission(
    { [DIGRAPH_FIELD.id]: "teacher: ch, fish: sh, telephone: ph" },
    [DIGRAPH_FIELD],
  );
  assert.equal(missingTh[0]?.isReady, false);

  const incompleteContrast = checkRetrievalSubmission(
    { [CONTRAST_FIELD.id]: "cup and cab only" },
    [CONTRAST_FIELD],
  );
  assert.equal(incompleteContrast[0]?.isReady, false);
  assert.equal(incompleteContrast[0]?.checks.find((c) => c.id === "g7-0-2-ret-contrast-pair")?.passed, false);

  const emptyBoth = checkRetrievalSubmission({ [DIGRAPH_FIELD.id]: "   " }, [DIGRAPH_FIELD]);
  assert.equal(emptyBoth[0]?.isReady, false);
});

test("g7-0-2 Step 1 files respect roadmap line caps and pure TS isolation", () => {
  const caps: readonly [string, number][] = [
    ["retrieval-target-types-grade-7.ts", 22],
    ["letter-combinations.ts", 145],
    ["retrieval-letter-combinations.ts", 155],
    ["retrieval-grade-7.ts", 35],
    ["__tests__/letter-combinations-retrieval.test.ts", 165],
  ];
  for (const [rel, max] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
    if (!rel.startsWith("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(src), false, `${rel} must be pure TS`);
    }
  }
});
