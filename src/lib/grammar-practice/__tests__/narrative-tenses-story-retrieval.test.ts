import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeStoryBackgroundSentence,
  analyzeStoryFlashbackSentence,
  detectStoryMissingFlashbackError,
  detectStoryStativeContinuousError,
  detectStoryV2AfterHadError,
  detectStoryWhileSimplePastError,
} from "../narrative-tenses-story";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const BG_FIELD: RetrievalPromptField = {
  id: "story-g-1-ret-bg",
  labelFa: "پس‌زمینه و رویداد اصلی",
  placeholderEn: "While the old man was walking through the park, he found a small key.",
  requiredCues: [],
  targetTense: "story-g-1-background-interrupted",
};

const FB_FIELD: RetrievalPromptField = {
  id: "story-g-1-ret-fb",
  labelFa: "فلاش‌بک با گذشتهٔ کامل",
  placeholderEn: "When they arrived at the station, the train had already left.",
  requiredCues: [],
  targetTense: "story-g-1-flashback-perfect",
};

test("story-g-1 analyzer detects valid narrative tenses and key errors", () => {
  const bg = analyzeStoryBackgroundSentence(
    "While the old man was walking through the park, he found a small key.",
  );
  assert.equal(bg.hasPastContinuous, true);
  assert.equal(bg.hasPastSimpleEvent, true);
  assert.equal(bg.hasTimeLink, true);
  assert.equal(bg.hasNoErrors, true);

  const fb = analyzeStoryFlashbackSentence(
    "When they arrived at the station, the train had already left.",
  );
  assert.equal(fb.hasPastPerfect, true);
  assert.equal(fb.hasPastSimpleAnchor, true);
  assert.equal(fb.hasTimeCue, true);
  assert.equal(fb.hasNoErrors, true);

  assert.equal(detectStoryWhileSimplePastError("While he walked home, he found a key."), true);
  assert.equal(detectStoryWhileSimplePastError("While he was walking home, he found a key."), false);
  assert.equal(detectStoryMissingFlashbackError("When they arrived, the train already left."), true);
  assert.equal(detectStoryMissingFlashbackError("When they arrived, the train had already left."), false);
  assert.equal(detectStoryV2AfterHadError("She realized she had already went home."), true);
  assert.equal(detectStoryV2AfterHadError("She realized she had already gone home."), false);
  assert.equal(detectStoryStativeContinuousError("He was knowing the answer."), true);
  assert.equal(detectStoryStativeContinuousError("While she was walking, she realized she had lost her bag."), false);
});

test("story-g-1 retrieval checker accepts valid synthesized & supplementary answers", () => {
  const res = checkRetrievalSubmission(
    {
      "story-g-1-ret-bg": "It was raining heavily when Mina reached the bus stop.",
      "story-g-1-ret-fb": "After the traveler had rested for an hour, he continued his journey.",
    },
    [BG_FIELD, FB_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("story-g-1 retrieval checker flags all 4 narrative errors with Persian hints", () => {
  const badBg1 = checkRetrievalSubmission(
    { "story-g-1-ret-bg": "While he walked through the park, he found a key." },
    [BG_FIELD],
  )[0];
  assert.equal(badBg1.isReady, false);
  assert.match(badBg1.checks.map((c) => c.feedbackFa).join(" "), /Past Continuous|was\/were/);

  const badBg2 = checkRetrievalSubmission(
    { "story-g-1-ret-bg": "While she was walking home, she was realizing the truth." },
    [BG_FIELD],
  )[0];
  assert.equal(badBg2.isReady, false);
  assert.match(badBg2.checks.map((c) => c.feedbackFa).join(" "), /حالتی/);

  const badFb1 = checkRetrievalSubmission(
    { "story-g-1-ret-fb": "When they arrived, the train already left." },
    [FB_FIELD],
  )[0];
  assert.equal(badFb1.isReady, false);
  assert.match(badFb1.checks.map((c) => c.feedbackFa).join(" "), /had \+ P\.P\./);

  const badFb2 = checkRetrievalSubmission(
    { "story-g-1-ret-fb": "When I called, she had already went out." },
    [FB_FIELD],
  )[0];
  assert.equal(badFb2.isReady, false);
  assert.match(badFb2.checks.map((c) => c.feedbackFa).join(" "), /شکل سوم/);
});

test("story-g-1 retrieval checker rejects empty or unrelated text cleanly", () => {
  const res = checkRetrievalSubmission(
    { "story-g-1-ret-bg": "hello", "story-g-1-ret-fb": "" },
    [BG_FIELD, FB_FIELD],
  );
  assert.equal(res[0].isReady, false);
  assert.equal(res[1].isReady, false);
});
