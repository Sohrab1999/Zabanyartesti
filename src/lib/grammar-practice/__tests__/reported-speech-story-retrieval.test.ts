import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeStoryReportedQuestion,
  analyzeStoryReportedStatement,
  detectStoryNoBackshiftError,
  detectStoryPresentReportingBackshiftError,
  detectStoryPronounNotShiftedError,
  detectStoryQuestionOrderKeptError,
} from "../reported-speech-story";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const STMT_FIELD: RetrievalPromptField = {
  id: "story-g-2-ret-stmt",
  labelFa: "نقل‌قول خبری با عقب‌بردن زمان",
  placeholderEn: "He said that he was looking for his hat.",
  requiredCues: [],
  targetTense: "story-g-2-statement-backshift",
};

const Q_FIELD: RetrievalPromptField = {
  id: "story-g-2-ret-q",
  labelFa: "نقل‌قول پرسشی با ترتیب خبری",
  placeholderEn: "She asked him where he had bought the ticket.",
  requiredCues: [],
  targetTense: "story-g-2-question-order",
};

test("story-g-2 analyzer handles optional that, backshift, pronouns, and indirect question order", () => {
  const s1 = analyzeStoryReportedStatement("He said that he was looking for his hat.");
  assert.equal(s1.hasPastReportingVerb, true);
  assert.equal(s1.hasBackshiftedVerb, true);
  assert.equal(s1.hasNoErrors, true);

  const s2 = analyzeStoryReportedStatement("Ali said he would help me.");
  assert.equal(s2.hasPastReportingVerb, true);
  assert.equal(s2.hasBackshiftedVerb, true);
  assert.equal(s2.hasNoErrors, true);

  const q1 = analyzeStoryReportedQuestion("She asked him where he had bought the ticket.");
  assert.equal(q1.hasAskedVerb, true);
  assert.equal(q1.hasIndirectClause, true);
  assert.equal(q1.hasNoQuestionMark, true);
  assert.equal(q1.hasNoErrors, true);

  const q2 = analyzeStoryReportedQuestion("He asked if she was ready.");
  assert.equal(q2.hasNoErrors, true);
  assert.equal(q2.hasIndirectClause, true);

  assert.equal(detectStoryNoBackshiftError("He said that he is looking for his hat."), true);
  assert.equal(detectStoryNoBackshiftError("He said that he was looking for his hat."), false);
  assert.equal(detectStoryPronounNotShiftedError("He said that I was looking for my hat."), true);
  assert.equal(detectStoryPronounNotShiftedError("He said that he was looking for his hat."), false);
  assert.equal(detectStoryQuestionOrderKeptError("She asked him where did he buy the ticket?"), true);
  assert.equal(detectStoryQuestionOrderKeptError("She asked him where had he bought the ticket."), true);
  assert.equal(detectStoryQuestionOrderKeptError("She asked him where he had bought the ticket."), false);
  assert.equal(detectStoryPresentReportingBackshiftError("He says that he was tired."), true);
  assert.equal(detectStoryPresentReportingBackshiftError("He says that he is tired."), false);
});

test("story-g-2 retrieval checker accepts valid reported statements & questions (6/6)", () => {
  const res = checkRetrievalSubmission(
    {
      "story-g-2-ret-stmt": "Mina said she could swim well.",
      "story-g-2-ret-q": "She asked him where he had bought the ticket.",
    },
    [STMT_FIELD, Q_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("story-g-2 retrieval checker flags backshift, pronoun, inversion, and question mark errors", () => {
  const badBackshift = checkRetrievalSubmission(
    { "story-g-2-ret-stmt": "He said that he is looking for his hat." },
    [STMT_FIELD],
  )[0];
  assert.equal(badBackshift.isReady, false);
  assert.match(badBackshift.checks.map((c) => c.feedbackFa).join(" "), /عقب می‌رود/);

  const badPronoun = checkRetrievalSubmission(
    { "story-g-2-ret-stmt": "He said that I was looking for my hat." },
    [STMT_FIELD],
  )[0];
  assert.equal(badPronoun.isReady, false);
  assert.match(badPronoun.checks.map((c) => c.feedbackFa).join(" "), /ضمایر I و my/);

  const badInversion = checkRetrievalSubmission(
    { "story-g-2-ret-q": "She asked him where did he buy the ticket?" },
    [Q_FIELD],
  )[0];
  assert.equal(badInversion.isReady, false);
  assert.match(badInversion.checks.map((c) => c.feedbackFa).join(" "), /خبری/);

  const badQMark = checkRetrievalSubmission(
    { "story-g-2-ret-q": "She asked him where he had bought the ticket?" },
    [Q_FIELD],
  )[0];
  assert.equal(badQMark.isReady, false);
  assert.match(badQMark.checks.map((c) => c.feedbackFa).join(" "), /علامت سؤال/);
});
