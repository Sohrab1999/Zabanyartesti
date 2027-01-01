import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeCollocMakeDoSentence,
  analyzeCollocTakeHaveSentence,
  detectCollocLiteralPersianError,
  detectCollocMakeDoSwapError,
  detectCollocTenseUninflectedError,
} from "../delexicalized-verbs-colloc";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const MD_FIELD: RetrievalPromptField = {
  id: "colloc-g-1-ret-md",
  labelFa: "کالوکیشن‌های make و do",
  placeholderEn: "She made progress and did her homework.",
  requiredCues: [],
  targetTense: "colloc-g-1-make-do",
};

const TH_FIELD: RetrievalPromptField = {
  id: "colloc-g-1-ret-th",
  labelFa: "کالوکیشن‌های take و have",
  placeholderEn: "We took a break and had a chat.",
  requiredCues: [],
  targetTense: "colloc-g-1-take-have",
};

test("colloc-g-1 analyzer detects valid make/do/take/have chunks and 3 error classes", () => {
  const md = analyzeCollocMakeDoSentence("She made significant progress and did me a favor.");
  assert.equal(md.hasMakeColloc, true);
  assert.equal(md.hasDoColloc, true);
  assert.equal(md.hasNoErrors, true);

  const th = analyzeCollocTakeHaveSentence("Let's take a short break and have a chat.");
  assert.equal(th.hasTakeColloc, true);
  assert.equal(th.hasHaveColloc, true);
  assert.equal(th.hasNoErrors, true);

  assert.equal(detectCollocMakeDoSwapError("She did a good decision yesterday."), true);
  assert.equal(detectCollocMakeDoSwapError("He made his homework."), true);
  assert.equal(detectCollocMakeDoSwapError("She made a good decision."), false);

  assert.equal(detectCollocLiteralPersianError("He wants to do progress quickly."), true);
  assert.equal(detectCollocLiteralPersianError("Could you make me a favor?"), true);
  assert.equal(detectCollocLiteralPersianError("She got a good decision."), true);
  assert.equal(detectCollocLiteralPersianError("Could you do me a favor?"), false);

  assert.equal(detectCollocTenseUninflectedError("She make significant progress yesterday."), true);
  assert.equal(detectCollocTenseUninflectedError("She made significant progress yesterday."), false);
});

test("colloc-g-1 retrieval checker accepts valid 2-part sentences (6/6)", () => {
  const res = checkRetrievalSubmission(
    {
      "colloc-g-1-ret-md": "She made significant progress. Could you do me a favor?",
      "colloc-g-1-ret-th": "We should take a short break and have a chat about your plans.",
    },
    [MD_FIELD, TH_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("colloc-g-1 retrieval checker flags swap, literal Persian, and uninflected verb errors", () => {
  const badSwap = checkRetrievalSubmission(
    { "colloc-g-1-ret-md": "She did a decision and made homework." },
    [MD_FIELD],
  )[0];
  assert.equal(badSwap.isReady, false);
  assert.match(badSwap.checks.map((c) => c.feedbackFa).join(" "), /make برای نتیجه/);

  const badLit = checkRetrievalSubmission(
    { "colloc-g-1-ret-md": "He will do progress and make me a favor." },
    [MD_FIELD],
  )[0];
  assert.equal(badLit.isReady, false);
  assert.match(badLit.checks.map((c) => c.feedbackFa).join(" "), /فارسی ترجمه نکنید/);

  const badTense = checkRetrievalSubmission(
    { "colloc-g-1-ret-th": "Ali take a break and have an impact." },
    [TH_FIELD],
  )[0];
  assert.equal(badTense.isReady, false);
  assert.match(badTense.checks.map((c) => c.feedbackFa).join(" "), /صرف کنید/);
});
