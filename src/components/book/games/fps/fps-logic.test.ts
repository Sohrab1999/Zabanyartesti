import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { BookData } from "@/data/books/types";
import { getMapLayout, hasLineOfSight, LAYOUTS, segmentIntersectsAABB2D } from "./layouts";
import {
  groundHeightAt, isBoxWalkable, resolveHorizontal, triggerTacticalDash, triggerTacticalSlide,
} from "./physics";
import { createCageState, stepCage } from "./cage";
import { DEFAULT_DASH_COOLDOWN_MS } from "./constants";
import { createInitialSceneBridge } from "./hooks/fps-bridge-init";
import { clearDailyContractsCache, getDailyContracts } from "./contracts";
import { bookDataToLessons, buildPool } from "./questions";
import type { FpsLesson, SceneBridge } from "./types";

export function makeDummyBridge(): SceneBridge {
  const b = createInitialSceneBridge();
  b.keys.w = true;
  b.keys.shift = true;
  b.vel.z = -5.5;
  return b;
}

function makeBenchmarkLessons(): FpsLesson[] {
  return [1, 2, 3, 4].map((num) => ({
    number: num,
    title: `Lesson ${num}`,
    titleFa: `درس ${num}`,
    vocabulary: Array.from({ length: 30 }, (_, idx) => ({
      word: `word_${num}_${idx}`, fa: `معنی_${num}_${idx}`, pos: "n.", exampleEn: `Ex ${num}_${idx}.`,
    })),
    quizzes: Array.from({ length: 8 }, (_, idx) => ({
      question: `Quiz ${num}-${idx}?`, options: [`A_${idx}`, `B_${idx}`, `C_${idx}`, `D_${idx}`],
      answer: idx % 4, explanation: `Explain ${idx}`,
    })),
    conversations: [{
      lines: Array.from({ length: 6 }, (_, idx) => ({
        speaker: idx % 2 === 0 ? "Ali" : "Reza", en: `Dialogue line ${num}_${idx} in English`, fa: `مکالمه ${num}_${idx}`,
      })),
    }],
  }));
}

describe("FPS Core Logic Verification - Part 1", () => {
  it("1. layouts.ts defines 6 distinct map layouts with physical structures and jump pads", () => {
    for (const id of ["range", "arch", "snow", "dust", "cyber", "orbital"] as const) {
      const layout = getMapLayout(id);
      assert.equal(layout.id, id);
      assert.ok(layout.boxes.length >= 3);
      assert.ok(layout.jumpPads.length >= 1);
      assert.ok((layout.destructibleCrates?.length ?? 0) >= 2);
      assert.ok((layout.cryoBarrels?.length ?? 0) >= 2);
    }
    assert.ok((LAYOUTS.arch.teleporters?.length ?? 0) >= 2);
    assert.ok((LAYOUTS.orbital.teleporters?.length ?? 0) >= 2);
  });

  it("2. groundHeightAt returns elevated topY when player is above a walkable crate", () => {
    const crate = LAYOUTS.dust.boxes[0]!;
    assert.equal(isBoxWalkable(crate), true);
    assert.equal(groundHeightAt(crate.x, crate.z, 0, LAYOUTS.dust), 0);
    assert.equal(groundHeightAt(crate.x, crate.z, crate.h - 0.1, LAYOUTS.dust), crate.h);
  });

  it("3. resolveHorizontal pushes player out of solid obstacles", () => {
    const crate = LAYOUTS.dust.boxes[0]!;
    const blocked = resolveHorizontal(crate.x, crate.z, "dust", 0);
    assert.ok(Math.hypot(blocked.x - crate.x, blocked.wz - crate.z) > crate.w * 0.5);

    const onTop = resolveHorizontal(crate.x, crate.z, "dust", crate.h);
    assert.equal(onTop.x, crate.x);
    assert.equal(onTop.wz, crate.z);

    const dc = LAYOUTS.dust.destructibleCrates![0]!;
    const blockedByCrate = resolveHorizontal(dc.x, dc.z, "dust", 0, {});
    assert.ok(Math.hypot(blockedByCrate.x - dc.x, blockedByCrate.wz - dc.z) > dc.w * 0.5);

    const passThroughBroken = resolveHorizontal(dc.x, dc.z, "dust", 0, { [dc.id]: { hp: 0, broken: true } });
    assert.equal(passThroughBroken.x, dc.x);
    assert.equal(passThroughBroken.wz, dc.z);
  });

  it("4. segmentIntersectsAABB2D and hasLineOfSight detect occlusion", () => {
    assert.equal(segmentIntersectsAABB2D(0, 0, 0, 10, 0, 5, 1, 1), true);
    assert.equal(hasLineOfSight(-4.6, 0, -4.6, 7, LAYOUTS.arch), false);
    assert.equal(hasLineOfSight(0, 0, 0, 7, LAYOUTS.arch), true);
    assert.equal(hasLineOfSight(0, 0, 0, 7, LAYOUTS.arch, { "arch-holo-1": 5000 }, 1000), false);
  });

  it("5. Tactical Crouch-Slide & Word Cage ducking evasion", () => {
    const b = makeDummyBridge();
    assert.equal(triggerTacticalSlide(b), true);
    assert.ok(b.slideTimer > 0.6);

    const cageHit = createCageState({ x: 0, y: 1.55, z: 6.5 }, { x: 0, y: 1.55, z: 7 }, 1);
    assert.equal(stepCage(cageHit, 0, 1.55, 7, 0.2, false), "hit");

    const cageDuck = createCageState({ x: 0, y: 1.55, z: 6.5 }, { x: 0, y: 1.55, z: 7 }, 1);
    assert.notEqual(stepCage(cageDuck, 0, 1.0, 7, 0.2, true), "hit");
  });

  it("6. Tactical Dash / Dodge burst & cooldown enforcement", () => {
    const b = makeDummyBridge();
    assert.equal(triggerTacticalDash(b, 1, 0, 1000), true);
    assert.ok(b.dashTimer > 0.15);
    assert.equal(b.dashCdUntil, 1000 + DEFAULT_DASH_COOLDOWN_MS);
    b.dashTimer = 0;
    assert.equal(triggerTacticalDash(b, -1, 0, 2500), false);
    assert.equal(triggerTacticalDash(b, -1, 0, 1000 + DEFAULT_DASH_COOLDOWN_MS + 100), true);
  });

  it("7. V6-OPT-8.1: buildPool executes 100 runs in < 25ms with O(1) distractors and unique options", () => {
    const lessons = makeBenchmarkLessons();
    for (let w = 0; w < 10; w++) buildPool(lessons, -1, "word-hunt", "high", `WARMUP-${w}`);

    const cpuStart = process.cpuUsage();
    for (let i = 0; i < 100; i++) {
      const pool = buildPool(lessons, -1, "word-hunt", "high", `SEED-${i}`);
      assert.equal(pool.length, 18);
    }
    const cpuDiff = process.cpuUsage(cpuStart);
    const cpuMs = (cpuDiff.user + cpuDiff.system) / 1000;
    assert.ok(cpuMs < 25, `100x buildPool consumed ${cpuMs.toFixed(2)}ms CPU (budget < 25ms)`);

    for (const mode of ["word-hunt", "listening-hunt", "rapid-fire", "synonym-clash", "dialogue-reflex"] as const) {
      const pool = buildPool(lessons, -1, mode, "high", "VERIFY-UNIQUENESS");
      assert.ok(pool.length >= 10, `${mode} should return populated pool`);
      for (const q of pool) {
        assert.ok(q.options.includes(q.correct), `${mode}: correct option missing`);
        assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, q.options.length);
      }
    }
  });

  it("8. V6-OPT-8.1: seedCode produces 100% deterministic buildPool outputs", () => {
    const lessons = makeBenchmarkLessons();
    const runA = buildPool(lessons, -1, "word-hunt", "high", "V6-DETERMINISTIC");
    const runB = buildPool(lessons, -1, "word-hunt", "high", "V6-DETERMINISTIC");
    const runC = buildPool(lessons, -1, "word-hunt", "high", "DIFFERENT-SEED");
    assert.deepEqual(runA, runB);
    assert.notDeepEqual(runA.map((q) => q.correct), runC.map((q) => q.correct));
  });

  it("9. V6-OPT-8.2: getDailyContracts and bookDataToLessons cache references cleanly", () => {
    clearDailyContractsCache();
    const c1 = getDailyContracts("2026-11-19");
    const c2 = getDailyContracts("2026-11-19");
    assert.strictEqual(c1, c2);
    assert.notStrictEqual(c1, getDailyContracts("2026-11-20"));
    assert.equal(c1.length, 3);

    let ofLessonCalls = 0;
    const mockBook = {
      chapters: [{ id: 1, title: "L1", titleFa: "درس ۱" }],
      vocab: { ofLesson: () => (++ofLessonCalls, [{ word: "protect", meaning: "حفظ کردن", pos: "v." }]) },
      quiz: { seed: [] },
      conversations: [],
    } as unknown as BookData;

    assert.strictEqual(bookDataToLessons(mockBook), bookDataToLessons(mockBook));
    assert.equal(ofLessonCalls, 1);

    for (const rel of [
      "src/components/book/games/fps/questions-sampling.ts",
      "src/components/book/games/fps/questions-builder.ts",
      "src/components/book/games/fps/questions.ts",
      "src/components/book/games/fps/questions-modes.ts",
      "src/components/book/games/fps/contracts.ts",
      "src/components/book/games/fps/fps-logic.test.ts",
    ]) {
      const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines}`);
    }
  });
});
