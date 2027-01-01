import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { computeDailyMissionState } from "../components/book/home/daily-mission-logic";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

test("Phase 2.1: HomeView uses single /api/attempts fetch, single useNextActionQueue, and orphan components are deleted", () => {
  const homeSrc = read("src/components/book/home-view.tsx");
  assert.ok(homeSrc.includes("useHomeAttemptsAndPulses"), "HomeView must use consolidated useHomeAttemptsAndPulses hook");
  assert.ok(!homeSrc.includes("usePulses"), "HomeView must not invoke a duplicate usePulses() fetch");
  assert.ok(!homeSrc.includes('fetch(`/api/attempts'), "HomeView must not perform a raw inline /api/attempts fetch");
  assert.equal(homeSrc.match(/useNextActionQueue\(/g)?.length, 1, "HomeView must execute useNextActionQueue once");

  const hubSrc = read("src/components/book/home/command-hub/today-command-hub.tsx");
  assert.ok(!hubSrc.includes("useNextActionQueue("), "TodayCommandHub must receive queueState prop instead of calling hook again");

  assert.equal(fs.existsSync(path.join(process.cwd(), "src/components/book/next-action-card.tsx")), false);
  assert.equal(fs.existsSync(path.join(process.cwd(), "src/components/book/home/daily-mission-stepper.tsx")), false);

  for (const rel of [
    "src/components/book/texts/use-real-text-read.ts",
    "src/components/book/texts/conversation-card.tsx",
    "src/components/book/texts/reading-card.tsx",
  ]) {
    assert.ok(!read(rel).includes("daily-mission-stepper"), `${rel} must import directly from daily-mission-logic`);
  }
});

test("Phase 2.2 & 2.3: DS_CLEAN_ZERO compliance across command-hub & HomeChallengeCards + interactive queue + touchable ring", () => {
  const cleanFiles = [
    "src/components/book/home/command-hub/today-command-hub.tsx",
    "src/components/book/home/command-hub/streak-status-strip.tsx",
    "src/components/book/home/command-hub/queue-preview-bar.tsx",
    "src/components/book/home/command-hub/today-goal-ring.tsx",
    "src/components/book/home/command-hub/today-mission-strip.tsx",
    "src/components/book/home/home-challenges-and-stats.tsx",
  ];
  const tinyFontRe = /text-\[(?:[0-9]|10(?:\.\d+)?)px\]/;
  for (const rel of cleanFiles) {
    const src = read(rel);
    assert.ok(!src.includes("font-black"), `${rel} must not use font-black`);
    assert.ok(!src.includes("rounded-full"), `${rel} must not use static rounded-full pills`);
    assert.ok(!src.includes("Sparkles"), `${rel} must not use Sparkles icon`);
    assert.ok(!tinyFontRe.test(src), `${rel} must not use sub-11px font sizes`);
  }

  const hubSrc = read("src/components/book/home/command-hub/today-command-hub.tsx");
  const streakStripSrc = read("src/components/book/home/command-hub/streak-status-strip.tsx");
  assert.ok(hubSrc.includes("QueuePreviewBar"), "TodayCommandHub must render interactive QueuePreviewBar");
  assert.ok(hubSrc.includes("StreakStatusStrip"), "TodayCommandHub must render StreakStatusStrip");
  assert.ok(streakStripSrc.includes("savedByFreezeToday") && streakStripSrc.includes("wasBroken"), "StreakStatusStrip must handle freeze-saved and broken-streak states");
  assert.ok(hubSrc.includes('suppressGoalEcho={action.id === "daily-goal"}'), "TodayCommandHub must suppress goal heading echo");

  const ringSrc = read("src/components/book/home/command-hub/today-goal-ring.tsx");
  assert.ok(ringSrc.includes("min-h-10"), "TodayGoalRing controls must be >= 40px touch targets");
  assert.ok(ringSrc.includes("امتیاز امروز (این کتاب)"), "TodayGoalRing must label per-book scope clearly");
  assert.ok(ringSrc.includes("setPickedDay"), "TodayGoalRing 7-day strip must be touchable buttons");

  const stripSrc = read("src/components/book/home/command-hub/today-mission-strip.tsx");
  assert.ok(stripSrc.includes("setPracticeIntent"), "TodayMissionStrip Step 1 must set practice intent");

  const mission = computeDailyMissionState({
    todayWordsCount: 0,
    srsDoneToday: 0,
    textReadToday: false,
    quizDoneToday: false,
  });
  assert.ok(mission.steps[2].title.includes("آزمون یا چالش"));
});

test("Phase 2: all created and modified files strictly obey line ceilings", () => {
  const ceilings: [string, number][] = [
    ["src/hooks/use-home-attempts-and-pulses.ts", 95],
    ["src/components/book/home/command-hub/streak-status-strip.tsx", 75],
    ["src/components/book/home/command-hub/queue-preview-bar.tsx", 85],
    ["src/components/book/home/command-hub/today-command-hub.tsx", 160],
    ["src/components/book/home/command-hub/today-goal-ring.tsx", 145],
    ["src/components/book/home/command-hub/today-mission-strip.tsx", 110],
    ["src/components/book/home/daily-mission-logic.ts", 125],
    ["src/components/book/home/home-challenges-and-stats.tsx", 175],
    ["src/components/book/home-view.tsx", 145],
    ["src/lib/habit-loop-gen2-phase2.test.ts", 115],
  ];
  for (const [rel, max] of ceilings) {
    const lines = read(rel).replace(/\n$/, "").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines, exceeding ceiling ${max}`);
  }
});
