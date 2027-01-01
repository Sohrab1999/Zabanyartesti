import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { shouldIgnoreWordleKeyEvent } from "./use-wordle-keyboard";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");

describe("wordle keyboard guard & midnight lock (TASK-003 & TASK-004)", () => {
  const activeCtx = {
    active: true,
    paused: false,
    exitAsk: false,
    tutorialOpen: false,
    hasOpenDialog: false,
  };

  it("accepts clean letter, Enter, and Backspace events during active play", () => {
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "a", ctrlKey: false, metaKey: false, altKey: false, repeat: false, target: { tagName: "BODY" } as unknown as EventTarget },
        activeCtx,
      ),
      false,
    );
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "Enter", ctrlKey: false, metaKey: false, altKey: false, repeat: false, target: { tagName: "DIV" } as unknown as EventTarget },
        activeCtx,
      ),
      false,
    );
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "Backspace", ctrlKey: false, metaKey: false, altKey: false, repeat: true, target: { tagName: "DIV" } as unknown as EventTarget },
        activeCtx,
      ),
      false,
    );
  });

  it("ignores events targeting INPUT, TEXTAREA, SELECT, contentEditable, or textbox descendants (BUG-003)", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
      assert.equal(
        shouldIgnoreWordleKeyEvent(
          { key: "a", ctrlKey: false, metaKey: false, altKey: false, target: { tagName } as unknown as EventTarget },
          activeCtx,
        ),
        true,
        `should ignore ${tagName}`,
      );
    }

    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "e", ctrlKey: false, metaKey: false, altKey: false, target: { tagName: "DIV", isContentEditable: true } as unknown as EventTarget },
        activeCtx,
      ),
      true,
    );

    assert.equal(
      shouldIgnoreWordleKeyEvent(
        {
          key: "k",
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          target: { tagName: "SPAN", closest: () => ({}) } as unknown as EventTarget,
        },
        activeCtx,
      ),
      true,
    );
  });

  it("ignores events when any modal/dialog or tutorial is open, on modifier shortcuts, or on Enter key repeat", () => {
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "a", ctrlKey: false, metaKey: false, altKey: false, target: { tagName: "BODY" } as unknown as EventTarget },
        { ...activeCtx, hasOpenDialog: true },
      ),
      true,
    );
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "a", ctrlKey: false, metaKey: false, altKey: false, target: { tagName: "BODY" } as unknown as EventTarget },
        { ...activeCtx, tutorialOpen: true },
      ),
      true,
    );
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "k", ctrlKey: true, metaKey: false, altKey: false, target: { tagName: "BODY" } as unknown as EventTarget },
        activeCtx,
      ),
      true,
    );
    assert.equal(
      shouldIgnoreWordleKeyEvent(
        { key: "Enter", ctrlKey: false, metaKey: false, altKey: false, repeat: true, target: { tagName: "BODY" } as unknown as EventTarget },
        activeCtx,
      ),
      true,
    );
  });

  it("locks activeDayKey across midnight during active play and avoids bare todayKey() in actions (BUG-005)", () => {
    const gameSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-game.ts"), "utf8");
    const actionsSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-actions.ts"), "utf8");

    assert.match(gameSrc, /const \[activeDayKey, setActiveDayKey\] = useState<string>\(\(\) => todayKey\(\)\)/);
    assert.match(gameSrc, /if \(dailyPlayingView\) return;/);
    assert.match(gameSrc, /useWordleKeyboard\(/);
    assert.doesNotMatch(actionsSrc, /todayKey\(/);
    assert.doesNotMatch(actionsSrc, /window\.addEventListener\("keydown"/);
  });

  it("fixes daily-chip typo and uses resolveActiveStreak + cached snapshots (ARCH-001)", () => {
    const chipSrc = fs.readFileSync(path.join(WORDLE_DIR, "daily-chip.tsx"), "utf8");
    assert.doesNotMatch(chipSrc, /آفرید!/);
    assert.match(chipSrc, /آفرین!/);
    assert.match(chipSrc, /resolveActiveStreak\(/);
    assert.match(chipSrc, /getDailyStateSnapshot/);
  });
});
