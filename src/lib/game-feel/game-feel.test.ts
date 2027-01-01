import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FeedbackBus } from "./feedback-bus";
import { FloatingPopupsStore, MAX_POOLED_POPUPS } from "./floating-popups-store";
import { HitStopController } from "./hit-stop-controller";
import {
  addTrauma,
  computeSquashScale,
  easeOutBack,
  sampleTraumaShake,
  stepTraumaDecay,
} from "./trauma-math";

describe("trauma-math & squash-stretch curves", () => {
  it("scales shake quadratically (trauma^2) and decays smoothly to zero", () => {
    let t = addTrauma(0, 0.2);
    assert.equal(t, 0.2);
    const light = sampleTraumaShake(t, 0.5);
    assert.ok(Math.abs(light.shake - 0.04) < 1e-6);

    t = addTrauma(t, 0.6);
    assert.ok(Math.abs(t - 0.8) < 1e-6);
    const heavy = sampleTraumaShake(t, 0.5);
    assert.ok(Math.abs(heavy.shake - 0.64) < 1e-6);

    // After 1 second at decay 1.35/s, trauma must reach 0 and produce zero offset
    t = stepTraumaDecay(t, 1.0, 1.35);
    assert.equal(t, 0);
    const rest = sampleTraumaShake(t, 1.5);
    assert.equal(rest.offsetX, 0);
    assert.equal(rest.offsetY, 0);
    assert.equal(rest.rollRad, 0);
  });

  it("overshoots past 1.0 on easeOutBack and settles at (1, 1) on completion", () => {
    const mid = easeOutBack(0.5);
    assert.ok(mid > 1.0, `Expected overshoot > 1.0 at t=0.5, got ${mid}`);

    const start = computeSquashScale(0, 1.25, 0.8);
    assert.ok(Math.abs(start.scaleX - 1.25) < 1e-6);
    assert.ok(Math.abs(start.scaleY - 0.8) < 1e-6);

    const end = computeSquashScale(1, 1.25, 0.8);
    assert.deepEqual(end, { scaleX: 1, scaleY: 1 });
  });
});

describe("HitStopController overlapping protection", () => {
  it("only allows the newest hit-stop ID to restore timeScale to 1.0", () => {
    const ctrl = new HitStopController();
    assert.equal(ctrl.getTimeScale(1000), 1.0);

    const firstId = ctrl.trigger(50, 0.05, 1000);
    assert.equal(ctrl.getTimeScale(1010), 0.05);

    const secondId = ctrl.trigger(80, 0.05, 1020);
    assert.notEqual(firstId, secondId);

    // First timer firing early must NOT restore time scale while second freeze is active
    assert.equal(ctrl.tryRestore(firstId), false);
    assert.equal(ctrl.getTimeScale(1040), 0.05);

    // Newest timer restores time scale cleanly
    assert.equal(ctrl.tryRestore(secondId), true);
    assert.equal(ctrl.getTimeScale(1040), 1.0);
    ctrl.reset();
  });
});

describe("FloatingPopupsStore object pooling & FeedbackBus", () => {
  it("reuses pooled popup slots without exceeding MAX_POOLED_POPUPS and moves along arc", () => {
    const store = new FloatingPopupsStore();
    for (let i = 0; i < MAX_POOLED_POPUPS + 6; i++) {
      store.spawn({
        label: `+${(i + 1) * 10}`,
        startX: 100,
        startY: 300,
        targetX: 200,
        targetY: 40,
        durationMs: 400,
      });
    }
    const active = store.getActive();
    assert.equal(active.length, MAX_POOLED_POPUPS);

    store.step(200);
    const midItem = store.getActive()[0];
    assert.ok(midItem.y < 300 && midItem.x > 100);

    store.step(300);
    assert.equal(store.getActive().length, 0);
  });

  it("coordinates trauma, hit-stop, popups, and WCAG 3-flash-per-second cap in FeedbackBus", () => {
    const bus = new FeedbackBus();
    const tier = bus.emit(
      {
        kind: "on_combo",
        comboCount: 4,
        scoreDelta: 50,
        originX: 120,
        originY: 240,
      },
      2000,
    );
    assert.equal(tier, "large");
    assert.ok(bus.getTrauma() >= 0.7);
    assert.equal(bus.hitStop.isActive(2010), true);
    assert.equal(bus.popups.getActive().length, 1);

    // Trigger 3 more large events within the same 1-second window -> 4th flash must be throttled
    bus.emit({ kind: "on_victory" }, 2100);
    bus.emit({ kind: "on_victory" }, 2200);
    const thirdFlashId = bus.getLastFlash()?.id;
    bus.emit({ kind: "on_victory" }, 2300);
    assert.equal(bus.getLastFlash()?.id, thirdFlashId);

    // Accessibility reduceMotion immediately clears trauma & hit-stop
    bus.setAccessibility({ reduceMotion: true });
    assert.equal(bus.getTrauma(), 0);
    assert.equal(bus.hitStop.isActive(2310), false);
  });
});
