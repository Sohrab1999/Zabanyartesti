import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getDailyStateSnapshot, loadDailyState, loadDailyStreak, saveDailyStreak, writeDailyState,
} from "./daily-store";
import { judgeVerdicts, resolveActiveStreak } from "./helpers";
import { pickDailyWord, pickInfiniteWord, validateHardModeGuess } from "./wordle-engine";
import { buildSpoilerFreeShareText } from "./wordle-share";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");
const RAW_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u23F8\u25B6\u2713\u232B]/u;
const O4_FORBIDDEN = [/designfuchen/i, /Word\s+Atlas/i, /منبع\s*تصویر/];

function createMockStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, String(v)); },
    removeItem: (k: string) => { map.delete(k); },
    clear: () => { map.clear(); },
  };
}

describe("Wordle Master Contracts Suite (TASK-016, TASK-019 & TASK-020)", () => {
  it("enforces daily-store normalization, metadata, corrupt rejection, snapshot cache, and book isolation", () => {
    const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
    const prevWindow = (globalThis as { window?: unknown }).window;
    const storage = createMockStorage();
    (globalThis as { localStorage?: unknown }).localStorage = storage;
    (globalThis as { window?: unknown }).window = { dispatchEvent: () => true };
    try {
      writeDailyState("book-a", {
        date: "2026-12-04", guesses: ["EARTH", "WATER"], status: "won",
        elapsedSecs: 42.4, durationSecs: 42.4, finalized: true,
      });
      const snap1 = getDailyStateSnapshot("book-a");
      const snap2 = getDailyStateSnapshot("book-a");
      assert.strictEqual(snap1, snap2);
      assert.deepEqual(snap1?.guesses, ["earth", "water"]);
      assert.equal(snap1?.durationSecs, 42);
      assert.equal(snap1?.finalized, true);
      assert.equal(loadDailyState("book-b"), null);

      storage.setItem("visionone:wordle-daily:book-bad", "{bad-json");
      assert.equal(loadDailyState("book-bad"), null);
      storage.setItem("visionone:wordle-streak:book-bad", JSON.stringify({ date: "2026-02-31", streak: Number.NaN }));
      assert.equal(loadDailyStreak("book-bad"), null);

      saveDailyStreak("book-a", { date: "2026-12-03", streak: 4 });
      assert.equal(loadDailyStreak("book-a")?.streak, 4);
      assert.equal(loadDailyStreak("book-b"), null);
    } finally {
      if (prevStorage === undefined) delete (globalThis as { localStorage?: unknown }).localStorage;
      else (globalThis as { localStorage?: unknown }).localStorage = prevStorage;
      if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
      else (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it("verifies wordle-engine pure rules: judgeVerdicts, activeStreak, daily seed, infinite non-repeat, Hard Mode", () => {
    assert.deepEqual(judgeVerdicts("erase", "speed", 5), ["present", "absent", "absent", "present", "present"]);
    assert.equal(resolveActiveStreak({ date: "2026-12-03", streak: 5 }, "2026-12-04", "playing"), 5);
    assert.equal(resolveActiveStreak({ date: "2026-12-01", streak: 5 }, "2026-12-04", "playing"), 0);
    assert.equal(resolveActiveStreak({ date: "2026-12-04", streak: 5 }, "2026-12-04", "lost"), 0);

    const pool = ["apple", "drink", "earth", "plant", "water"].map((word) => ({ word }));
    const d1 = pickDailyWord(pool, "vision-one", "2026-12-04");
    assert.equal(d1, pickDailyWord(pool, "vision-one", "2026-12-04"));
    const inf1 = pickInfiniteWord(pool, [d1]);
    assert.notEqual(inf1.word, d1);

    assert.ok(validateHardModeGuess("drink", ["house"], "place", 5)?.includes("E"));
    assert.equal(validateHardModeGuess("place", ["house"], "place", 5), null);
  });

  it("guarantees spoiler-free share output with clean LTR date", () => {
    const out = buildSpoilerFreeShareText({
      guesses: ["earth", "water"], answer: "water", wordLen: 5,
      won: true, isDaily: true, dateKey: "2026-12-04", activeStreak: 2,
    });
    assert.doesNotMatch(out.toLowerCase(), /water|earth/);
    assert.match(out, /2026-12-04/);
    assert.doesNotMatch(out, /2,026|۲٬۰۲۶/);
  });

  it("enforces Infinite-only 4th-guess audio clue (TASK-019), book isolation & saveAttempt signature (TASK-020)", () => {
    const clueSrc = fs.readFileSync(path.join(WORDLE_DIR, "clue-banner.tsx"), "utf8");
    const finishSrc = fs.readFileSync(path.join(WORDLE_DIR, "daily-finish.ts"), "utf8");
    const gameSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-game.ts"), "utf8");

    assert.match(clueSrc, /const showAudioClue = !isDaily && committedCount >= 4/);
    assert.match(clueSrc, /<SpeakButton[\s\S]*?size="md"/);

    // TASK-020: saveAttempt contract for wordle-win-2, wordle-champion, weekly leaderboard
    assert.match(finishSrc, /saveAttempt\(bookId,\s*GAME_KEY,\s*\{/);
    assert.match(finishSrc, /total:\s*1/);
    assert.match(finishSrc, /correct:\s*win\s*\?\s*1\s*:\s*0/);
    assert.match(finishSrc, /detail:\s*\{[\s\S]*word:\s*answerWord[\s\S]*rows:\s*rowsUsed[\s\S]*mode:\s*gameMode[\s\S]*level:/);

    // TASK-020: book switch resets state, stops speech, clears timers
    assert.match(gameSrc, /scopedBookId !== activeBookId/);
    assert.match(gameSrc, /stopSpeaking\(\)/);
    assert.match(gameSrc, /window\.clearTimeout/);
  });

  it("enforces static quality gates across every wordle file (<=165 lines, zero emojis, ARIA, SpeakButton md, O4)", () => {
    const boardSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-board.tsx"), "utf8");
    const doneSrc = fs.readFileSync(path.join(WORDLE_DIR, "done-view.tsx"), "utf8");
    assert.match(boardSrc, /role="grid"/);
    assert.match(boardSrc, /role="row"/);
    assert.match(boardSrc, /role="gridcell"/);
    assert.match(doneSrc, /<SpeakButton[\s\S]*?size="md"/);

    for (const file of fs.readdirSync(WORDLE_DIR)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const src = fs.readFileSync(path.join(WORDLE_DIR, file), "utf8");
      const lines = src.replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 165, `${file} has ${lines} lines (max 165)`);
      if (file.endsWith(".test.ts")) continue;
      assert.doesNotMatch(src, RAW_EMOJI_RE, `${file} contains raw emoji`);
      const stripped = src.replace(/^import\s+.*$/gm, "");
      for (const pat of O4_FORBIDDEN) {
        assert.doesNotMatch(stripped, pat, `${file} violates O4 rule (${pat})`);
      }
    }
  });
});
