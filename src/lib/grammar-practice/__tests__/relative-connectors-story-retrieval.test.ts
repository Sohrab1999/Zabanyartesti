import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeStoryConnectorSentence,
  analyzeStoryRelativeClause,
  detectStoryResumptivePronounError,
  detectStoryWhereForPlaceSubjectError,
  detectStoryWhoWhichSwapError,
} from "../relative-connectors-story";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const REL_FIELD: RetrievalPromptField = {
  id: "story-g-3-ret-rel",
  labelFa: "جمله‌وارهٔ موصولی در داستان",
  placeholderEn: "The shopkeeper who sold him the coat smiled politely.",
  requiredCues: [],
  targetTense: "story-g-3-relative-clause",
};

const CONN_FIELD: RetrievalPromptField = {
  id: "story-g-3-ret-conn",
  labelFa: "ربط‌دهندهٔ داستانی همراه کاما",
  placeholderEn: "Suddenly, the door opened and a stranger stepped inside.",
  requiredCues: [],
  targetTense: "story-g-3-story-connector",
};

test("story-g-3 analyzer handles who/which/that/where, resumptive pronouns, and connectors", () => {
  const r1 = analyzeStoryRelativeClause("The shopkeeper who sold him the coat smiled politely.");
  assert.equal(r1.hasRelativePronoun, true);
  assert.equal(r1.hasVerbClause, true);
  assert.equal(r1.hasNoErrors, true);

  const r2 = analyzeStoryRelativeClause("This is the quiet cafe where the two friends met every evening.");
  assert.equal(r2.hasRelativePronoun, true);
  assert.equal(r2.hasNoErrors, true);

  const c1 = analyzeStoryConnectorSentence("Suddenly, the door opened and a stranger stepped inside.");
  assert.equal(c1.hasConnector, true);
  assert.equal(c1.hasCommaAfterConnector, true);
  assert.equal(c1.hasVerbClause, true);
  assert.equal(c1.hasNoErrors, true);

  assert.equal(detectStoryWhoWhichSwapError("The shopkeeper which sold him the coat smiled."), true);
  assert.equal(detectStoryWhoWhichSwapError("The key who he found was small."), true);
  assert.equal(detectStoryWhoWhichSwapError("The shopkeeper who sold him the coat smiled."), false);

  assert.equal(detectStoryResumptivePronounError("The key which he found it was small."), true);
  assert.equal(detectStoryResumptivePronounError("The shopkeeper who he sold the coat smiled."), true);
  assert.equal(detectStoryResumptivePronounError("The key which he found was small."), false);

  assert.equal(detectStoryWhereForPlaceSubjectError("The old house where stood on the hill was empty."), true);
  assert.equal(detectStoryWhereForPlaceSubjectError("The old house which stood on the hill was empty."), false);
});

test("story-g-3 retrieval checker accepts valid relative clause & story connector (6/6)", () => {
  const res = checkRetrievalSubmission(
    {
      "story-g-3-ret-rel": "He showed me the small key which he had found in the park.",
      "story-g-3-ret-conn": "Finally, an old man opened the door.",
    },
    [REL_FIELD, CONN_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("story-g-3 retrieval checker flags swap, resumptive pronoun, where-subject, and missing comma", () => {
  const badSwap = checkRetrievalSubmission(
    { "story-g-3-ret-rel": "The shopkeeper which sold him the coat smiled." },
    [REL_FIELD],
  )[0];
  assert.equal(badSwap.isReady, false);
  assert.match(badSwap.checks.map((c) => c.feedbackFa).join(" "), /who/);

  const badResump = checkRetrievalSubmission(
    { "story-g-3-ret-rel": "The coat which he bought it was warm." },
    [REL_FIELD],
  )[0];
  assert.equal(badResump.isReady, false);
  assert.match(badResump.checks.map((c) => c.feedbackFa).join(" "), /ضمیر تکراری/);

  const badWhere = checkRetrievalSubmission(
    { "story-g-3-ret-rel": "The old house where stood on the hill was empty." },
    [REL_FIELD],
  )[0];
  assert.equal(badWhere.isReady, false);
  assert.match(badWhere.checks.map((c) => c.feedbackFa).join(" "), /فاعلِ فعل بعدی/);

  const badComma = checkRetrievalSubmission(
    { "story-g-3-ret-conn": "Suddenly the door opened and a stranger stepped inside." },
    [CONN_FIELD],
  )[0];
  assert.equal(badComma.isReady, false);
  assert.match(badComma.checks.map((c) => c.feedbackFa).join(" "), /کاما/);
});
