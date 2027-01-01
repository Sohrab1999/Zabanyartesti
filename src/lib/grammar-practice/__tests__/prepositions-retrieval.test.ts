import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const TIME_FIELD: RetrievalPromptField = {
  id: "l4g2-ret-time",
  labelFa: "جملهٔ ۱ — زمان سفر با in / on / at",
  placeholderEn: "We are going to Shiraz in spring on Friday evening.",
  requiredCues: ["in", "on", "at"],
  targetTense: "prepositions-time-scale",
};

const ROUTE_FIELD: RetrievalPromptField = {
  id: "l4g2-ret-route",
  labelFa: "جملهٔ ۲ — مسیر و وسیله نقلیه با from...to / by",
  placeholderEn: "We traveled from Tehran to Bukan by bus.",
  requiredCues: ["from", "to", "by"],
  targetTense: "prepositions-place-route",
};

const ZERO_FIELD: RetrievalPromptField = {
  id: "l4g2-ret-zero",
  labelFa: "جملهٔ ۳ — عبارت زمانی بدون حرف اضافه (next / last / every)",
  placeholderEn: "My family will visit Mashhad next week.",
  requiredCues: ["next", "last", "every", "tomorrow"],
  targetTense: "prepositions-zero-time",
};

test("prepositions-time-scale accepts valid in/on/at time sentences and catches scale & zero-prep traps", () => {
  const ok1 = checkRetrievalSentence("We are going to Shiraz in spring on Friday evening.", TIME_FIELD);
  assert.equal(ok1.isReady, true);
  assert.ok(ok1.checks.every((c) => c.passed));

  const ok2 = checkRetrievalSentence("I walk in the park at sunset.", TIME_FIELD);
  assert.equal(ok2.isReady, true);

  const inFriday = checkRetrievalSentence("We meet in Friday evening.", TIME_FIELD);
  assert.equal(inFriday.isReady, false);
  assert.equal(inFriday.checks.find((c) => c.id === "prep-time-scale-clean")?.passed, false);

  const inSunset = checkRetrievalSentence("I walk in sunset every day.", TIME_FIELD);
  assert.equal(inSunset.isReady, false);
  assert.equal(inSunset.checks.find((c) => c.id === "prep-time-scale-clean")?.passed, false);

  const atSpring = checkRetrievalSentence("They travel at spring.", TIME_FIELD);
  assert.equal(atSpring.isReady, false);
});

test("prepositions-place-route accepts from...to / by / on the bus / at home and catches with bus & by the bus", () => {
  const ok1 = checkRetrievalSentence("We traveled from Tehran to Bukan by bus.", ROUTE_FIELD);
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("My brother is on the bus right now.", ROUTE_FIELD);
  assert.equal(ok2.isReady, true);

  const withBus = checkRetrievalSentence("She goes to school with bus.", ROUTE_FIELD);
  assert.equal(withBus.isReady, false);
  assert.equal(withBus.checks.find((c) => c.id === "prep-transport-place-clean")?.passed, false);

  const byTheBus = checkRetrievalSentence("He travels by the bus every morning.", ROUTE_FIELD);
  assert.equal(byTheBus.isReady, false);
  assert.equal(byTheBus.checks.find((c) => c.id === "prep-transport-place-clean")?.passed, false);

  const inHome = checkRetrievalSentence("The children were in home this morning.", ROUTE_FIELD);
  assert.equal(inHome.isReady, false);
});

test("prepositions-zero-time accepts next/last/every without prepositions and catches at last night / on next Friday", () => {
  const ok1 = checkRetrievalSentence("My family will visit Mashhad next week.", ZERO_FIELD);
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("My uncle arrived from Shiraz last night.", ZERO_FIELD);
  assert.equal(ok2.isReady, true);

  const atLastNight = checkRetrievalSentence("I saw him at last night.", ZERO_FIELD);
  assert.equal(atLastNight.isReady, false);
  assert.equal(atLastNight.checks.find((c) => c.id === "prep-zero-no-prep")?.passed, false);

  const onNextFriday = checkRetrievalSentence("We will go to Rasht on next Friday.", ZERO_FIELD);
  assert.equal(onNextFriday.isReady, false);
  assert.equal(onNextFriday.checks.find((c) => c.id === "prep-zero-no-prep")?.passed, false);
});

test("checkRetrievalSubmission evaluates all 3 l4-g2 travel sentences together and preserves prior topics", () => {
  const results = checkRetrievalSubmission(
    {
      "l4g2-ret-time": "We are going to Shiraz in spring on Friday evening.",
      "l4g2-ret-route": "We traveled from Tehran to Bukan by bus.",
      "l4g2-ret-zero": "My family will visit Mashhad next week.",
    },
    [TIME_FIELD, ROUTE_FIELD, ZERO_FIELD],
  );
  assert.equal(results.length, 3);
  assert.ok(results.every((r) => r.isReady));

  // Verify prior topic dispatch still works seamlessly via retrieval-dispatch.ts
  const modalsCheck = checkRetrievalSentence("You can't be hungry right now.", {
    id: "modals-regression",
    labelFa: "حدس منفی",
    placeholderEn: "You can't be hungry.",
    requiredCues: ["can't be"],
    targetTense: "modals-cant-deduction",
  });
  assert.equal(modalsCheck.isReady, true);
});

test("Step 1 l4-g2 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-prepositions.ts", 175],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/prepositions-retrieval.test.ts", 150],
  ];
  for (const [rel, maxLines] of caps) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (max ${maxLines})`);
    assert.equal(/\bfrom\s+["']react["']|document\.|window\./.test(content), false, `${rel} must stay pure`);
  }
});
