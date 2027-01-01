import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSpoilerFreeShareText, buildWordleVerdictMatrix } from "./wordle-share";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");
const RAW_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u23F8\u25B6\u2713\u232B]/u;

describe("Wordle Phase 3 UI/UX, WAI-ARIA, DS hygiene & spoiler-free share contracts", () => {
  it("builds accurate verdict matrix and spoiler-free daily/infinite share text (TASK-010)", () => {
    const matrix = buildWordleVerdictMatrix(["erase", "speed"], "speed", 5);
    assert.deepEqual(matrix, [
      ["present", "absent", "absent", "present", "present"],
      ["correct", "correct", "correct", "correct", "correct"],
    ]);

    const dailyText = buildSpoilerFreeShareText({
      guesses: ["erase", "speed"],
      answer: "speed",
      wordLen: 5,
      won: true,
      isDaily: true,
      dateKey: "2026-12-04",
      activeStreak: 3,
    });
    assert.match(dailyText, /2026-12-04/);
    assert.doesNotMatch(dailyText, /2,026|۲٬۰۲۶/);
    assert.match(dailyText, /۲\/۶/);
    assert.match(dailyText, /زنجیرهٔ ۳ روزه/);
    assert.doesNotMatch(dailyText.toLowerCase(), /speed|erase/);

    const lossText = buildSpoilerFreeShareText({
      guesses: ["tree", "book", "door", "lamp", "desk", "bird"],
      answer: "fish",
      wordLen: 4,
      won: false,
      isDaily: false,
      dateKey: "2026-12-04",
      activeStreak: 0,
    });
    assert.match(lossText, /۴ حرفی/);
    assert.match(lossText, /X\/۶/);
    assert.doesNotMatch(lossText.toLowerCase(), /fish|tree|bird/);
  });

  it("enforces WAI-ARIA grid structure, colorblind cues, and verdict-aware keyboard labels (TASK-007 & TASK-008)", () => {
    const boardSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-board.tsx"), "utf8");
    const kbSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-keyboard.tsx"), "utf8");

    assert.match(boardSrc, /role="grid"/);
    assert.match(boardSrc, /aria-rowcount=\{MAX_ROWS\}/);
    assert.match(boardSrc, /aria-colcount=\{activeLen\}/);
    assert.match(boardSrc, /role="row"/);
    assert.match(boardSrc, /aria-rowindex=\{r \+ 1\}/);
    assert.match(boardSrc, /role="gridcell"/);
    assert.match(boardSrc, /aria-colindex=\{c \+ 1\}/);
    assert.match(boardSrc, /dvh/);
    assert.match(boardSrc, /VerdictCue/);

    assert.match(kbSrc, /VERDICT_FA\[st\]/);
    assert.match(kbSrc, /min-h-11/);
    assert.match(kbSrc, /<Delete /);
    assert.match(kbSrc, /<bdi dir="ltr"/);
  });

  it("enforces >=12px typography, zero raw emojis, and safe Bidi across all wordle runtime files (TASK-009)", () => {
    for (const file of fs.readdirSync(WORDLE_DIR)) {
      if ((!file.endsWith(".ts") && !file.endsWith(".tsx")) || file.endsWith(".test.ts")) continue;
      const src = fs.readFileSync(path.join(WORDLE_DIR, file), "utf8");
      const lines = src.replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 165, `${file} has ${lines} lines (max 165)`);
      assert.doesNotMatch(src, /text-\[(?:[0-9]|1[01])px\]/, `${file} contains <12px typography`);
      assert.doesNotMatch(src, RAW_EMOJI_RE, `${file} contains a raw emoji or disallowed symbol`);
    }
  });

  it("unifies DoneView with SpeakButton md, confetti, gameName, reviewItems, and spoiler-free ResultScreen title (TASK-010)", () => {
    const doneSrc = fs.readFileSync(path.join(WORDLE_DIR, "done-view.tsx"), "utf8");
    const shareCardSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-share-card.tsx"), "utf8");

    assert.match(doneSrc, /export function WordleDoneView/);
    assert.doesNotMatch(doneSrc, /export function DailyDoneView|export function InfiniteDoneView/);
    assert.match(doneSrc, /<SpeakButton[\s\S]*?size="md"/);
    assert.match(doneSrc, /gameName="وردل ویژن"/);
    assert.match(doneSrc, /celebrate=\{won\}/);
    assert.match(doneSrc, /fireConfetti\(\)/);
    assert.match(doneSrc, /ادامه در حالت بی‌نهایت/);
    assert.match(doneSrc, /reviewItems=\{reviewItems\}/);
    assert.match(doneSrc, /<WordleShareCard/);
    assert.match(doneSrc, /<bdi dir="ltr">/);
    assert.doesNotMatch(doneSrc, /title=\{[^}]*(activeAnswer|dailyAnswer)/);
    assert.match(shareCardSrc, /<bdi dir="ltr"[^>]*>\{dateKey\}<\/bdi>/);
  });
});
