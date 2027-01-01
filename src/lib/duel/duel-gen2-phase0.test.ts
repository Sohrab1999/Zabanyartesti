import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildDeepLinkUrl, describeDeepLinkTarget, parseDeepLink } from "@/lib/deep-link";
import {
  consumePendingDuelLaunch,
  hasPendingDuelLaunch,
  setPendingDuelLaunch,
} from "./duel-launch-store";
import { formatDuelRoomCodeFa } from "@/components/book/games/duel/duel-formatters";
import {
  buildChallengeShareUrl,
  buildDuelInviteUrl,
} from "@/components/book/games/duel/duel-transport-helpers";
import {
  advanceRevealForTests,
  createRoom,
  getRoomSnapshotForRejoin,
  joinRoom,
  startRoom,
  submitAnswer,
} from "./room-engine";
import { resetDuelStoreForTests } from "./room-store";
import { createGhostChallenge } from "./challenge-service";
import type { DuelServerQuestion } from "./room-types";

test("DeepLink supports duel (4 digits) and challenge (4-12 uppercase alphanumeric)", () => {
  const duelLink = parseDeepLink("?book=vision-one&duel=4821");
  assert.ok(duelLink);
  assert.equal(duelLink.book, "vision-one");
  assert.equal(duelLink.duel, "4821");
  assert.equal(duelLink.challenge, undefined);
  assert.match(describeDeepLinkTarget(duelLink), /دعوت دوئل آنلاین/);

  const chLink = parseDeepLink("?book=vision-one&view=games&challenge=abc123");
  assert.ok(chLink);
  assert.equal(chLink.view, "games");
  assert.equal(chLink.challenge, "ABC123");
  assert.match(describeDeepLinkTarget(chLink), /چالش نوبتی/);

  assert.deepEqual(parseDeepLink("?duel=12"), {});
  assert.deepEqual(parseDeepLink("?challenge=a!"), {});

  const built = buildDeepLinkUrl("https://example.com/", {
    book: "vision-one",
    view: "games",
    duel: "0942",
  });
  const parsed = new URL(built);
  assert.equal(parsed.searchParams.get("book"), "vision-one");
  assert.equal(parsed.searchParams.get("view"), "games");
  assert.equal(parsed.searchParams.get("duel"), "0942");
});

test("duel-launch-store stores, normalizes, and single-consumes pending payloads", () => {
  consumePendingDuelLaunch();
  assert.equal(hasPendingDuelLaunch(), false);

  setPendingDuelLaunch({ joinCode: "4821" });
  assert.equal(hasPendingDuelLaunch(), true);
  assert.deepEqual(consumePendingDuelLaunch(), { joinCode: "4821" });
  assert.equal(hasPendingDuelLaunch(), false);
  assert.equal(consumePendingDuelLaunch(), null);

  setPendingDuelLaunch({ challengeId: "abc123" });
  assert.deepEqual(consumePendingDuelLaunch(), { challengeId: "ABC123" });
});

test("buildDuelInviteUrl and buildChallengeShareUrl include view=games", () => {
  const g = globalThis as { window?: { location: { origin: string; pathname: string } } };
  const prevWindow = g.window;
  g.window = { location: { origin: "https://vision.test", pathname: "/" } };
  try {
    const invite = new URL(buildDuelInviteUrl("vision-one", "3940"));
    assert.equal(invite.searchParams.get("book"), "vision-one");
    assert.equal(invite.searchParams.get("view"), "games");
    assert.equal(invite.searchParams.get("duel"), "3940");

    const challenge = new URL(buildChallengeShareUrl("vision-two", "AB12CD"));
    assert.equal(challenge.searchParams.get("book"), "vision-two");
    assert.equal(challenge.searchParams.get("view"), "games");
    assert.equal(challenge.searchParams.get("challenge"), "AB12CD");
  } finally {
    if (prevWindow === undefined) delete g.window;
    else g.window = prevWindow;
  }
});

test("formatDuelRoomCodeFa converts digits one-by-one without thousands separator", () => {
  assert.equal(formatDuelRoomCodeFa("3940"), "۳۹۴۰");
  assert.equal(formatDuelRoomCodeFa("0123"), "۰۱۲۳");
  assert.equal(formatDuelRoomCodeFa("۴۸۲۱"), "۴۸۲۱");
  assert.equal(formatDuelRoomCodeFa("3,940"), "۳۹۴۰");
  assert.equal(formatDuelRoomCodeFa("3940").includes("٬"), false);
  assert.equal(formatDuelRoomCodeFa("3940").includes(","), false);
});

test("room-engine packSummary and GhostChallenge preserve lesson and category", () => {
  resetDuelStoreForTests();
  const pack: DuelServerQuestion[] = [
    { id: "q1", text: "What does save mean?", options: ["حفظ کردن", "رفتن"], answer: 0, lesson: 1, category: "vocabulary" },
    { id: "q2", text: "She ___ going to study.", options: ["is", "are"], answer: 0, lesson: 2, category: "grammar" },
  ];
  const created = createRoom({
    name: "علی",
    config: { book: "vision-one", lesson: -1, category: "all", rounds: 2 },
    pack,
    now: 1_000,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const { code, playerId: hostId } = created.data;
  const joined = joinRoom({ code, name: "سارا", now: 1_100 });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  const guestId = joined.data.playerId;

  startRoom({ code, playerId: hostId, scheduleTimers: false, now: 1_200 });
  for (let i = 0; i < 2; i++) {
    submitAnswer({ code, playerId: hostId, choice: 0, scheduleTimers: false, now: 1_500 + i * 3_000 });
    submitAnswer({ code, playerId: guestId, choice: 1, scheduleTimers: false, now: 1_600 + i * 3_000 });
    advanceRevealForTests(code, 2_500 + i * 3_000);
  }

  const endSnap = getRoomSnapshotForRejoin(code, 9_000);
  assert.ok(endSnap?.finished);
  assert.equal(endSnap.finished.packSummary[0]?.lesson, 1);
  assert.equal(endSnap.finished.packSummary[0]?.category, "vocabulary");
  assert.equal(endSnap.finished.packSummary[1]?.lesson, 2);
  assert.equal(endSnap.finished.packSummary[1]?.category, "grammar");

  const ch = createGhostChallenge({
    book: "vision-one",
    lesson: -1,
    category: "all",
    rounds: 2,
    creatorName: "علی",
    creatorScore: 25,
    creatorCorrect: 2,
    duration: 12,
    questions: endSnap.finished.packSummary,
    now: 10_000,
  });
  assert.equal(ch.ok, true);
  if (!ch.ok) return;
  assert.equal(ch.data.questions[0]?.lesson, 1);
  assert.equal(ch.data.questions[0]?.category, "vocabulary");
  assert.equal(ch.data.questions[1]?.lesson, 2);
  assert.equal(ch.data.questions[1]?.category, "grammar");
});

test("Phase 0 architectural line-count guardrails hold", () => {
  const limits: Array<[string, number]> = [
    ["src/lib/duel/duel-launch-store.ts", 60],
    ["src/lib/deep-link.ts", 190],
    ["src/components/book/deep-link-gate.tsx", 100],
    ["src/components/book/games/hub/use-game-launch.ts", 90],
    ["src/components/book/games/duel/duel-formatters.ts", 90],
    ["src/components/book/games/duel/engine.ts", 155],
    ["src/components/book/games/duel/use-duel-room-actions.ts", 120],
    ["src/components/book/games/duel/use-duel-transport.ts", 160],
    ["src/lib/duel/room-types.ts", 150],
    ["src/lib/duel/challenge-service.ts", 95],
  ];
  for (const [rel, maxLines] of limits) {
    const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
  }
});
