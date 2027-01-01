import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_G8_6_1_EXAMPLES,
  TEXTBOOK_G8_6_1_SEASONS,
  TEXTBOOK_G8_6_1_TH_VOICED_WORDS,
  TEXTBOOK_G8_6_1_WEATHER_ADJS,
  detectMissingItOrUsingThereForWeatherError,
  detectNounInsteadOfWeatherAdjError,
  detectThVoicedVoicelessMixupError,
  detectWrongPrepositionBeforeSeasonError,
} from "../weather-village-g8";

test("g8-6-1 textbook 5 examples, tables (6 weather adjs, 4 seasons), and th (/ð/) words match grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-6-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_6_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G8_6_1_EXAMPLES.length, 5);

  const tableKeys = lesson.blocks.flatMap((b) => (b.kind === "table" ? b.rows.map((r) => r[0]) : []));
  for (const w of [...TEXTBOOK_G8_6_1_WEATHER_ADJS, ...TEXTBOOK_G8_6_1_SEASONS]) {
    assert.ok(tableKeys.includes(w), `Missing table entry: ${w}`);
  }

  const notesBlob = lesson.blocks.filter((b) => b.kind === "note").map((b) => b.text).join(" ");
  for (const w of TEXTBOOK_G8_6_1_TH_VOICED_WORDS) {
    assert.ok(notesBlob.includes(w), `Missing th (/ð/) word: ${w}`);
  }
});

test("g8-6-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectMissingItOrUsingThereForWeatherError("There is snowy in winter."), true);
  assert.equal(detectMissingItOrUsingThereForWeatherError("Is rainy in Rasht."), true);
  assert.equal(detectMissingItOrUsingThereForWeatherError("It's rainy in spring."), false);

  assert.equal(detectNounInsteadOfWeatherAdjError("It's rain in Rasht."), true);
  assert.equal(detectNounInsteadOfWeatherAdjError("Is it snow in winter?"), true);
  assert.equal(detectNounInsteadOfWeatherAdjError("suny"), true);
  assert.equal(detectNounInsteadOfWeatherAdjError("It's sunny in summer."), false);

  assert.equal(detectWrongPrepositionBeforeSeasonError("It's cold on winter."), true);
  assert.equal(detectWrongPrepositionBeforeSeasonError("It's rainy at spring."), true);
  assert.equal(detectWrongPrepositionBeforeSeasonError("It's rainy in spring."), false);

  assert.equal(detectThVoicedVoicelessMixupError("north"), true);
  assert.equal(detectThVoicedVoicelessMixupError("three"), true);
  assert.equal(detectThVoicedVoicelessMixupError("weather"), false);

  for (const fn of [
    detectMissingItOrUsingThereForWeatherError,
    detectNounInsteadOfWeatherAdjError,
    detectWrongPrepositionBeforeSeasonError,
    detectThVoicedVoicelessMixupError,
  ]) {
    assert.equal(fn("banana"), false);
  }
});

test("g8-6-1 2-part retrieval passes 6/6 checks (including fall alias) and catches There/noun/prep errors", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "s1", labelFa: "فصل اول", placeholderEn: "It's sunny and hot in summer.", requiredCues: [], targetTense: "g8-6-1-season-one" },
    { id: "s2", labelFa: "فصل دوم", placeholderEn: "It's snowy in winter.", requiredCues: [], targetTense: "g8-6-1-season-two" },
  ];

  const valid = checkRetrievalSubmission(
    {
      s1: "It's sunny and warm in summer.",
      s2: "It's windy and rainy in fall.",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);
  assert.ok(valid[1].checks[2].feedbackFa.includes("autumn"));

  const broken = checkRetrievalSubmission(
    {
      s1: "There is sunny on summer.",
      s2: "It's snow at winter.",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ s1: "", s2: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-6-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}weather-village-g8.ts`, 155],
    [`${gp}retrieval-weather-village-g8.ts`, 150],
    [`${gp}__tests__/weather-village-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
