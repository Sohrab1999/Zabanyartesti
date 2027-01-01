import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { resolveAdventureLesson } from "../components/book/games/adventure-map/engine";
import { resolveCrosswordLesson } from "../components/book/games/crossword/types";
import { resolveDuelLesson } from "../components/book/games/duel/engine";
import { resolveFlappyLesson } from "../components/book/games/flappy-quiz/helpers";
import { resolveFpsLesson } from "../components/book/games/fps/use-fps-prefs";
import { resolveHangmanLesson } from "../components/book/games/hangman/engine";
import { resolveMemoryLesson } from "../components/book/games/memory/engine";
import { resolveSnakesLesson } from "../components/book/games/snakes-ladders/types";
import { resolveSpeedQuizLesson } from "../components/book/games/speed-quiz/helpers";

const SRC_ROOT = path.resolve(process.cwd(), "src");

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), "utf8");
}

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(SRC_ROOT, full).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) {
        continue;
      }
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

test("Phase 109-1: Hangman and Memory isolate session state to activeBookId and validate lessons", () => {
  assert.equal(resolveHangmanLesson(-1, [1, 2, 3]), -1);
  assert.equal(resolveHangmanLesson(2, [{ lesson: 1 }, { lesson: 2 }]), 2);
  assert.equal(resolveHangmanLesson(8, [{ lesson: 1 }, { lesson: 2 }]), -1);

  assert.equal(resolveMemoryLesson(-1, [1, 2]), -1);
  assert.equal(resolveMemoryLesson(2, [{ lesson: 1 }, { lesson: 2 }]), 2);
  assert.equal(resolveMemoryLesson(9, [{ lesson: 1 }, { lesson: 2 }]), 1);
  assert.equal(resolveMemoryLesson(9, []), -1);

  const hangmanHook = readSrc("components/book/games/hangman/use-hangman-game.ts");
  assert.match(hangmanHook, /scopedBookId !== activeBookId/);
  assert.match(hangmanHook, /resolveHangmanLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
  assert.match(hangmanHook, /setPhase\("setup"\)/);

  const hangmanControls = readSrc("components/book/games/hangman/use-hangman-controls.ts");
  assert.match(hangmanControls, /\[activeBookId,\s*clearRoundTimers\]/);

  const memoryHook = readSrc("components/book/games/memory/use-memory-game.ts");
  assert.match(memoryHook, /scopedBookId !== activeBookId/);
  assert.match(memoryHook, /resolveMemoryLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
  assert.match(memoryHook, /setCards\(\[\]\)/);

  const memoryControls = readSrc("components/book/games/memory/use-memory-controls.ts");
  assert.match(memoryControls, /\[activeBookId\]/);
});

test("Phase 109-2: Crossword isolates session state to bid and protects saveDraft from cross-book overwrite", () => {
  assert.equal(resolveCrosswordLesson(-1, [1, 2, 3]), -1);
  assert.equal(resolveCrosswordLesson(3, [{ lesson: 1 }, { lesson: 3 }]), 3);
  assert.equal(resolveCrosswordLesson(7, [{ lesson: 1 }, { lesson: 3 }]), -1);

  const crosswordHook = readSrc("components/book/games/crossword/use-crossword-game.ts");
  assert.match(crosswordHook, /scopedBookId !== bid/);
  assert.match(crosswordHook, /resolveCrosswordLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
  assert.match(crosswordHook, /if \(scopedBookId !== bid \|\| phase !== "playing" \|\| !puzzle/);
  assert.match(crosswordHook, /\[bid,\s*act\]/);
});

test("Phase 110-1: SpeedQuiz isolates session to bookId, validates lesson, and aborts AI/timers on book switch", () => {
  assert.equal(resolveSpeedQuizLesson(-1, [1, 2]), -1);
  assert.equal(resolveSpeedQuizLesson(2, [1, 2]), 2);
  assert.equal(resolveSpeedQuizLesson(5, [1, 2]), -1);

  const speedQuizHook = readSrc("components/book/games/speed-quiz/use-speed-quiz-game.ts");
  assert.match(speedQuizHook, /scopedBookId !== id/);
  assert.match(speedQuizHook, /resolveSpeedQuizLesson\(rawLesson,\s*lessons\)/);
  assert.match(speedQuizHook, /aiAbortRef\.current\?\.abort\(\)/);

  const speedQuizTimer = readSrc("components/book/games/speed-quiz/use-speed-quiz-timer.ts");
  assert.match(speedQuizTimer, /\[bookId\]/);
});

test("Phase 110-2: Snakes & Ladders and AdventureMap isolate sessions and reload autosave on book switch", () => {
  assert.equal(resolveSnakesLesson(-1, [1, 2]), -1);
  assert.equal(resolveSnakesLesson(1, [1, 2]), 1);
  assert.equal(resolveSnakesLesson(4, [1, 2]), -1);

  assert.equal(resolveAdventureLesson(-1, [1, 2]), -1);
  assert.equal(resolveAdventureLesson(2, [{ lesson: 1 }, { lesson: 2 }]), 2);
  assert.equal(resolveAdventureLesson(6, [{ lesson: 1 }, { lesson: 2 }]), -1);

  const snakesHook = readSrc("components/book/games/snakes-ladders/use-snakes-game.ts");
  assert.match(snakesHook, /scopedBookId !== activeBookId/);
  assert.match(snakesHook, /setSavedSession\(loadSnakesSession\(activeBookId\)\)/);
  assert.match(snakesHook, /if \(scopedBookId === activeBookId && m\.players\.length > 0\) persistTurnAutosave/);

  const adventureHook = readSrc("components/book/games/adventure-map/use-adventure-game.ts");
  assert.match(adventureHook, /scopedBookId !== activeBookId/);
  assert.match(adventureHook, /resolveAdventureLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
  assert.match(adventureHook, /usedWords\.current\.clear\(\)/);
});

test("Phase 111: Duel, FlappyQuiz, and FPS reset sessions, bot timers, and validate lessons on book switch", () => {
  assert.equal(resolveDuelLesson(-1, [1, 2, 3]), -1);
  assert.equal(resolveDuelLesson(3, [1, 2, 3]), 3);
  assert.equal(resolveDuelLesson(9, [1, 2, 3]), -1);

  assert.equal(resolveFlappyLesson(-1, [1, 2]), -1);
  assert.equal(resolveFlappyLesson(2, [1, 2]), 2);
  assert.equal(resolveFlappyLesson(5, [1, 2]), -1);

  assert.equal(resolveFpsLesson(-1, [1, 2]), -1);
  assert.equal(resolveFpsLesson(2, [1, 2]), 2);
  assert.equal(resolveFpsLesson(7, [1, 2]), -1);

  const duelHook = readSrc("components/book/games/duel/use-local-duel.ts");
  assert.match(duelHook, /scopedBookId !== activeBookId/);
  assert.match(duelHook, /resolveDuelLesson\(rawLesson,\s*lessons\)/);
  assert.match(duelHook, /clearBotTimer\(\)/);

  const flappySession = readSrc("components/book/games/flappy-quiz/use-flappy-session.ts");
  assert.match(flappySession, /scopedBookId !== activeBookId/);
  assert.match(flappySession, /\[activeBookId\]/);

  const flappyIndex = readSrc("components/book/games/flappy-quiz/index.tsx");
  assert.match(flappyIndex, /resolveFlappyLesson\(rawLesson,\s*bookLessons\)/);

  const fpsSession = readSrc("components/book/games/fps/hooks/use-fps-session.ts");
  assert.match(fpsSession, /\[bookId,\s*exitToSetup\]/);
});

test("Phase 112: Strict <= 200 raw lines ceiling holds across all non-data src/ files", () => {
  const files = collectSourceFiles(SRC_ROOT);
  const violations: string[] = [];
  for (const rel of files) {
    const rawLines = readSrc(rel).split("\n").length;
    if (rawLines > 200) {
      violations.push(`${rel}: ${rawLines} lines`);
    }
  }
  assert.deepEqual(violations, []);
});
