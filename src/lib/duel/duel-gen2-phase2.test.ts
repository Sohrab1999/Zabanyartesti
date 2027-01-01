import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  formatDuelRoomCodeFa,
  getDuelExitDialogCopy,
  resolveInitialSetupTab,
  updateDuelStreaks,
} from "@/components/book/games/duel/duel-formatters";

test("resolveInitialSetupTab opens join tab when invite code is present, live otherwise", () => {
  assert.equal(resolveInitialSetupTab("4821"), "join");
  assert.equal(resolveInitialSetupTab("۴۸۲۱"), "join");
  assert.equal(resolveInitialSetupTab(""), "live");
  assert.equal(resolveInitialSetupTab(undefined), "live");
});

test("updateDuelStreaks increments consecutive correct answers and resets on miss", () => {
  let s = { me: 0, opp: 0 };
  s = updateDuelStreaks(s, true, false);
  assert.deepEqual(s, { me: 1, opp: 0 });
  s = updateDuelStreaks(s, true, true);
  assert.deepEqual(s, { me: 2, opp: 1 });
  s = updateDuelStreaks(s, false, true);
  assert.deepEqual(s, { me: 0, opp: 2 });
});

test("getDuelExitDialogCopy tailors exit warning for online, bot, and ghost-challenge modes", () => {
  const online = getDuelExitDialogCopy("online");
  const bot = getDuelExitDialogCopy("offline-bot");
  const ghost = getDuelExitDialogCopy("ghost-challenge");

  assert.match(online.description, /حریفت/);
  assert.match(bot.title, /ربات/);
  assert.doesNotMatch(bot.description, /حریفت/);
  assert.match(ghost.title, /چالش نوبتی/);
  assert.doesNotMatch(ghost.description, /حریفت/);
});

test("ArenaLobbyView uses formatDuelRoomCodeFa and ArenaFinishedView fixes آمار بازی‌ها typo", () => {
  const lobbySrc = readFileSync(
    resolve(process.cwd(), "src/components/book/games/duel/arena-lobby-view.tsx"),
    "utf8",
  );
  assert.match(lobbySrc, /formatDuelRoomCodeFa/);
  assert.doesNotMatch(lobbySrc, /faNum\(Number\(s\.roomCode\)\)/);
  assert.equal(formatDuelRoomCodeFa("3940"), "۳۹۴۰");

  const finishSrc = readFileSync(
    resolve(process.cwd(), "src/components/book/games/duel/arena-finish-view.tsx"),
    "utf8",
  );
  assert.match(finishSrc, /آمار بازی‌ها/);
  assert.doesNotMatch(finishSrc, /آمارت/);
});

test("Phase 2 architectural line-count guardrails hold across all modified/created UI files", () => {
  const limits: Array<[string, number]> = [
    ["src/components/book/games/duel/duel-formatters.ts", 100],
    ["src/components/book/games/duel/engine.ts", 160],
    ["src/components/book/games/duel/use-duel-room-actions.ts", 125],
    ["src/components/book/games/duel/use-duel-transport.ts", 180],
    ["src/components/book/games/duel/duel-arena.tsx", 35],
    ["src/components/book/games/duel/arena-setup-tabs.tsx", 165],
    ["src/components/book/games/duel/arena-setup-view.tsx", 150],
    ["src/components/book/games/duel/arena-lobby-view.tsx", 160],
    ["src/components/book/games/duel/tug-of-war-bar.tsx", 170],
    ["src/components/book/games/duel/arena-play-view.tsx", 190],
    ["src/components/book/games/duel/arena-finish-view.tsx", 170],
    ["src/components/book/games/hub/use-duel-dialog-state.ts", 70],
    ["src/components/book/games/hub/hub-duel-dialogs.tsx", 90],
  ];
  for (const [rel, maxLines] of limits) {
    const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
  }
});
