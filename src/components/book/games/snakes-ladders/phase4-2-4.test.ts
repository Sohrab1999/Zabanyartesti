import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { QuizQuestionSeed } from "@/data/types";
import {
  formatDailySeed,
  formatDailyShareSummary,
  getDailyRecordKey,
  isBetterDailyRecord,
  isValidDailyRecord,
  loadDailySeededRecord,
  recordDailySeededAttempt,
  type DailySeededRecord,
} from "./daily-challenge";
import {
  WRONG_FEEDBACK_DELAY_MS,
  WRONG_PLAIN_DELAY_MS,
  appendMatchMistake,
  computeMatchStars,
  createMatchMistake,
  formatQuestionSpeechText,
  getWrongFeedbackDelayMs,
  hasSpeakableEnglish,
  resolveQuestionFeedbackNote,
} from "./feedback-logic";

const SAMPLE_VOCAB_Q: QuizQuestionSeed = {
  lesson: 1,
  scope: "lesson",
  level: "medium",
  category: "vocabulary",
  text: "Choose the best word: The cheetah is an ____ animal.",
  options: ["endangered", "domestic", "ancient", "tiny"],
  answer: 0,
};

const SAMPLE_GRAMMAR_Q: QuizQuestionSeed = {
  lesson: 2,
  scope: "lesson",
  level: "medium",
  category: "grammar",
  text: "She ____ to school every day.",
  options: ["go", "goes", "going", "gone"],
  answer: 1,
  explanation: "برای سوم‌شخص مفرد در زمان حال ساده، فعل s یا es می‌گیرد.",
};

test("Phase 4.2: hasSpeakableEnglish and formatQuestionSpeechText clean blanks", () => {
  assert.equal(hasSpeakableEnglish("endangered"), true);
  assert.equal(hasSpeakableEnglish("حیوان در خطر انقراض"), false);
  assert.equal(hasSpeakableEnglish("a"), false);
  assert.equal(
    formatQuestionSpeechText("She ____ to school every day."),
    "She , to school every day.",
  );
  assert.equal(
    formatQuestionSpeechText("She ____ to school every day.", "goes"),
    "She goes to school every day.",
  );
});

test("Phase 4.2: resolveQuestionFeedbackNote prioritizes explanation then vocab meaning", () => {
  const vocabMap = new Map<string, string>([["endangered", "در خطر انقراض"]]);
  assert.equal(
    resolveQuestionFeedbackNote(SAMPLE_GRAMMAR_Q, vocabMap),
    "برای سوم‌شخص مفرد در زمان حال ساده، فعل s یا es می‌گیرد.",
  );
  assert.equal(
    resolveQuestionFeedbackNote(SAMPLE_VOCAB_Q, vocabMap),
    "معنی «endangered»: در خطر انقراض",
  );
  assert.equal(resolveQuestionFeedbackNote(SAMPLE_VOCAB_Q, new Map()), null);
});

test("Phase 4.2: wrong feedback delay gives 2.5s when explanation or bot/solo mode applies", () => {
  assert.equal(getWrongFeedbackDelayMs("bot", false), WRONG_FEEDBACK_DELAY_MS);
  assert.equal(getWrongFeedbackDelayMs("hotseat", true), WRONG_FEEDBACK_DELAY_MS);
  assert.equal(getWrongFeedbackDelayMs("hotseat", false), WRONG_PLAIN_DELAY_MS);
});

test("Phase 4.3: createMatchMistake and appendMatchMistake record and deduplicate cleanly", () => {
  const m1 = createMatchMistake({ q: SAMPLE_GRAMMAR_Q, qNum: 3, pickedIdx: 0, playerName: "سارا", explanation: SAMPLE_GRAMMAR_Q.explanation ?? null });
  assert.equal(m1.chosen, "go");
  assert.equal(m1.correct, "goes");
  assert.equal(m1.playerName, "سارا");

  const list1 = appendMatchMistake([], m1);
  const exactDup = createMatchMistake({ q: SAMPLE_GRAMMAR_Q, qNum: 7, pickedIdx: 0, playerName: "سارا", explanation: SAMPLE_GRAMMAR_Q.explanation ?? null });
  assert.equal(appendMatchMistake(list1, exactDup).length, 1);

  const otherPlayer = createMatchMistake({ q: SAMPLE_GRAMMAR_Q, qNum: 8, pickedIdx: 2, playerName: "علی", explanation: SAMPLE_GRAMMAR_Q.explanation ?? null });
  assert.equal(appendMatchMistake(list1, otherPlayer).length, 2);
});

test("Phase 4.4: computeMatchStars and isBetterDailyRecord rank stars then moves then time", () => {
  assert.equal(computeMatchStars({ up: 3, down: 0 }, 1), 3);
  assert.equal(computeMatchStars({ up: 2, down: 1 }, 0), 2);
  assert.equal(computeMatchStars({ up: 0, down: 2 }, 0), 1);

  const prev: DailySeededRecord = { seed: 20261203, moves: 20, stars: 2, boardStars: 1, secs: 140, updatedAt: 1000 };
  assert.equal(isBetterDailyRecord({ seed: 20261203, moves: 25, stars: 3, secs: 200 }, prev), true);
  assert.equal(isBetterDailyRecord({ seed: 20261203, moves: 18, stars: 2, secs: 200 }, prev), true);
  assert.equal(isBetterDailyRecord({ seed: 20261203, moves: 20, stars: 2, secs: 120 }, prev), true);
  assert.equal(isBetterDailyRecord({ seed: 20261203, moves: 22, stars: 2, secs: 90 }, prev), false);
  assert.equal(isBetterDailyRecord({ seed: 20261204, moves: 40, stars: 1, secs: 300 }, prev), true);
});

test("Phase 4.4: daily-seeded localStorage persistence ignores stale seeds and formats share text", () => {
  const store = new Map<string, string>();
  const mockWindow = {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } },
    dispatchEvent: () => true,
  };
  const prevWin = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = mockWindow;
  try {
    assert.equal(getDailyRecordKey("vision-one"), "visionone:snakes:daily-best:vision-one");

    const first = recordDailySeededAttempt("vision-one", { seed: 20261203, moves: 18, stars: 2, boardStars: 1, secs: 110 });
    assert.equal(first.isNewBest, true);
    assert.equal(isValidDailyRecord(first.record), true);
    assert.equal(loadDailySeededRecord("vision-one", 20261203)?.moves, 18);
    assert.equal(loadDailySeededRecord("vision-one", 20261204), null);

    const worse = recordDailySeededAttempt("vision-one", { seed: 20261203, moves: 24, stars: 2, boardStars: 0, secs: 130 });
    assert.equal(worse.isNewBest, false);
    assert.equal(worse.record.moves, 18);

    assert.equal(formatDailySeed(20261203), "۲۰۲۶-۱۲-۰۳");
    const summary = formatDailyShareSummary({ seed: 20261203, winnerName: "سارا", humanWon: true, stars: 3, moves: 18, secs: 95, boardStars: 2, laddersUp: 3, snakesDown: 1, correct: 15, asked: 17 });
    assert.match(summary, /هزارتوی روزانه #۲۰۲۶-۱۲-۰۳/);
    assert.match(summary, /سارا/);
    assert.match(summary, /★★★/);
  } finally {
    if (prevWin === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window?: unknown }).window = prevWin;
  }
});

test("Phase 4.2–4.4 static audit: line ceiling <= 200, zero emojis, zero <Badge, SpeakButton md", () => {
  const dir = path.join(process.cwd(), "src/components/book/games/snakes-ladders");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
  for (const file of files) {
    const src = fs.readFileSync(path.join(dir, file), "utf8");
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 200, `${file} exceeds 200 lines (${lines})`);
    if (file.endsWith(".tsx")) {
      assert.equal(/[🛡️⚡🎲⭐🧠🐉🏆]/u.test(src), false, `System emoji in ${file}`);
      assert.equal(/text-\[(8|9|10|11)px\]/.test(src), false, `Sub-12px text in ${file}`);
      assert.equal(/<Badge\b/.test(src), false, `Forbidden <Badge in ${file}`);
      assert.equal(/<SpeakButton[^>]*size="sm"/.test(src), false, `SpeakButton size="sm" violates 40px target in ${file}`);
    }
  }
});
