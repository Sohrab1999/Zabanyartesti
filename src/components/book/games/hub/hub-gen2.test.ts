import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MissionView } from "@/lib/mission-store";
import type { SrsItem } from "@/lib/srs-store";
import { ALL_GAMES } from "./catalog";
import { computeHubSmartPick } from "./hub-smart-pick";
import {
  extractUniqueMistakeWords,
  syncResultMistakesToSrs,
} from "../kit/result-srs-sync";
import {
  buildDailyAxisLabels,
  parsePracticeTargetFromLevel,
} from "@/components/book/kpi/kpi-action-helpers";

function makeMission(overrides: {
  id?: string;
  title?: string;
  target?: number;
  xp?: number;
  progress?: number;
  done?: boolean;
}): MissionView {
  const id = overrides.id ?? "flappy-1";
  return {
    id,
    progress: overrides.progress ?? 0,
    done: overrides.done ?? false,
    claimed: false,
    def: {
      id,
      title: overrides.title ?? "۱ دور فلپی گزینش پرواز کن",
      emoji: "✈️",
      target: overrides.target ?? 1,
      xp: overrides.xp ?? 25,
      coins: 5,
    },
  };
}

function makeSrs(overrides: Partial<SrsItem> = {}): SrsItem {
  return {
    box: 1,
    seen: 3,
    wrong: 2,
    reps: 1,
    dueAt: 1_000,
    lapses: 1,
    streak: 0,
    ease: 2.3,
    interval: 1,
    lastGrade: null,
    ...overrides,
  };
}

describe("Games Hub Gen-2 Phases 3 & 4 — Smart Launcher, Auto-SRS & Actionable KPI", () => {
  it("Smart Pick Priority 1: prioritizes incomplete daily game mission and exposes exactly 1 missionGameKey", () => {
    const pick = computeHubSmartPick({
      quests: [
        makeMission({ id: "wordle-win-2", title: "۲ برد در وردل ویژن", target: 2, progress: 1 }),
      ],
      srsItems: { apple: makeSrs({ wrong: 3 }) },
      plays: { memory: 5 },
      games: ALL_GAMES,
      now: 5_000,
    });

    assert.equal(pick.source, "mission");
    assert.equal(pick.game.key, "wordle");
    assert.equal(pick.missionGameKey, "wordle");
    assert.equal(pick.activeMission?.id, "wordle-win-2");
    assert.ok(pick.reason.includes("مأموریت امروز"));
  });

  it("Smart Pick Priority 2: selects least-played recall game when no incomplete game mission exists and SRS has weak due words", () => {
    const pick = computeHubSmartPick({
      quests: [makeMission({ id: "flappy-1", done: true, progress: 1 })],
      srsItems: {
        apple: makeSrs({ wrong: 2, dueAt: 1_000 }),
        river: makeSrs({ box: 1, wrong: 0, dueAt: 2_000 }),
        mastered: makeSrs({ box: 4, wrong: 0, dueAt: 99_999 }),
      },
      plays: { cloze: 4, memory: 1, "listening-hunt": 3, scramble: 2 },
      games: ALL_GAMES,
      now: 5_000,
    });

    assert.equal(pick.source, "srs");
    assert.equal(pick.game.key, "memory");
    assert.equal(pick.missionGameKey, null);
    assert.equal(pick.weakSrsCount, 2);
    assert.ok(pick.reason.includes("نیازمند مرور"));
  });

  it("Smart Pick Priority 3 & 4: falls back to first unplayed game, then least-played game", () => {
    const unplayedPick = computeHubSmartPick({
      quests: [],
      srsItems: {},
      plays: { memory: 3 },
      games: ALL_GAMES,
    });
    assert.equal(unplayedPick.source, "unplayed");
    assert.equal(unplayedPick.game.key, "scramble");
    assert.equal(unplayedPick.missionGameKey, null);

    const allPlayed = Object.fromEntries(ALL_GAMES.map((g, idx) => [g.key, idx + 2]));
    allPlayed["wordle"] = 1;
    const fallbackPick = computeHubSmartPick({
      quests: [],
      srsItems: {},
      plays: allPlayed,
      games: ALL_GAMES,
    });
    assert.equal(fallbackPick.source, "fallback");
    assert.equal(fallbackPick.game.key, "wordle");
  });

  it("Auto-SRS Sync: deduplicates case-insensitively and stays strictly idempotent across double-runs", () => {
    const items = [
      { front: "  Apple ", back: "سیب" },
      { front: "apple", back: "سیب" },
      { front: "River", back: "رودخانه" },
      { front: "   ", back: "خالی" },
    ];
    assert.deepEqual(extractUniqueMistakeWords(items), ["Apple", "River"]);

    const synced = new Set<string>();
    const recorded: Array<[string, boolean]> = [];
    const mockRecord = (w: string, known: boolean) => recorded.push([w, known]);

    const first = syncResultMistakesToSrs(items, synced, mockRecord);
    const second = syncResultMistakesToSrs(items, synced, mockRecord);

    assert.equal(first, 2);
    assert.equal(second, 0);
    assert.deepEqual(recorded, [
      ["Apple", false],
      ["River", false],
    ]);
  });

  it("KPI Helpers: prevents duplicate date labels on 1-day charts and parses valid lesson targets", () => {
    const empty = buildDailyAxisLabels([]);
    assert.equal(empty.single, null);
    assert.equal(empty.isSparse, false);

    const singleDay = buildDailyAxisLabels([{ date: "2026-04-10", starts: 5 }]);
    assert.ok(singleDay.single && singleDay.single.length > 0);
    assert.equal(singleDay.first, "");
    assert.equal(singleDay.last, "");
    assert.equal(singleDay.isSparse, true);

    const multiDay = buildDailyAxisLabels([
      { date: "2026-04-08", starts: 2 },
      { date: "2026-04-09", starts: 4 },
      { date: "2026-04-10", starts: 7 },
    ]);
    assert.equal(multiDay.single, null);
    assert.ok(multiDay.first.length > 0);
    assert.ok(multiDay.last.length > 0);
    assert.equal(multiDay.isSparse, false);

    assert.deepEqual(parsePracticeTargetFromLevel("lesson-2"), { bookId: null, lesson: 2 });
    assert.deepEqual(parsePracticeTargetFromLevel("vision-one:lesson-3"), {
      bookId: "vision-one",
      lesson: 3,
    });
    assert.deepEqual(parsePracticeTargetFromLevel("grade-8:4"), { bookId: "grade-8", lesson: 4 });
    assert.deepEqual(parsePracticeTargetFromLevel("2:vocabulary:60"), { bookId: null, lesson: 2 });
    assert.equal(parsePracticeTargetFromLevel("all"), null);
    assert.equal(parsePracticeTargetFromLevel("daily"), null);
    assert.equal(parsePracticeTargetFromLevel("stage:1"), null);
    assert.equal(parsePracticeTargetFromLevel("word:normal"), null);
    assert.equal(parsePracticeTargetFromLevel("vision-one:all"), null);
  });
});
