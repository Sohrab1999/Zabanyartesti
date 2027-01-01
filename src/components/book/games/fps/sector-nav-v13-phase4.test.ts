/**
 * sector-nav-v13-phase4.test.ts — تست‌های واحد و معماری فاز ۴ نقشه راه `FPS v13`:
 * 1) سیستم زون‌های فعال (`CAR 1/5`..`CAR 5/5` در قطار و `ZONE 1/N` در سایر نقشه‌ها) و اسپاون هوشمند در شعاع بهینهٔ سلاح
 * 2) مقیاس پویای رادار (`Zoom-aware Radar`) و محاسبهٔ جهت‌یاب قطب‌نما به مرکز زون فعال
 * 3) بازتنظیم حرکت سریع در نقشه‌های بزرگ (`SPRINT_MULT = 1.65`, `DEFAULT_DASH_COOLDOWN_MS = 3200`) و نوارهای شتاب افقی
 * 4) سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های ایجاد و ویرایش‌شدهٔ فاز ۴
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_DASH_COOLDOWN_MS, SPRINT_MULT } from "./constants";
import { computePerkModifiers } from "./perks";
import { triggerTacticalDash } from "./physics-maneuvers";
import { VALID_MAPS } from "./prefs-storage";
import {
  computeDynamicRadarRange,
  resolveActiveSector,
  resolveSectorAwareTargetAnchor,
  resolveWeaponOptimalDistance,
} from "./sector-navigation";
import { applySpeedBoostStrips, getMapSpeedStrips } from "./speed-boost-strips";
import { computeSectorCompassMarker } from "./hud/hud-reference-utils";
import { HudSectorNav } from "./hud/hud-sector-nav";
import { HudStatusBar } from "./hud/hud-status-bar";
import { makeDummyBridge } from "./fps-logic.test";

describe("FPS v13 Phase 4 — Sector-Aware Spawning, Visual Navigation & Fast Traversal", () => {
  it("1. advances active sectors across waves (CAR 1/5..5/5 on range, ZONE 1/N on others) and spawns targets at weapon-optimal range", () => {
    const car1 = resolveActiveSector("range", 1);
    const car3 = resolveActiveSector("range", 3);
    const car5 = resolveActiveSector("range", 5);
    assert.strictEqual(car1.codeLabel, "CAR 1/5");
    assert.strictEqual(car3.codeLabel, "CAR 3/5");
    assert.strictEqual(car5.codeLabel, "CAR 5/5");
    assert.ok(car5.centerZ < car1.centerZ, "Train waves advance northward from rear car to locomotive");

    for (const mapId of VALID_MAPS) {
      const sec = resolveActiveSector(mapId, 1);
      assert.ok(sec.total >= 3, `${mapId} must define >= 3 navigable sectors`);
      if (mapId !== "range") assert.match(sec.codeLabel, /^ZONE 1\/\d+$/);
    }

    const sgDist = resolveWeaponOptimalDistance("shotgun");
    const snDist = resolveWeaponOptimalDistance("sniper");
    assert.ok(snDist > sgDist, "Sniper spawns at longer engagement distance than shotgun");

    // Player standing near south of 72m train while Wave 5 locomotive sector is far north:
    // targets stay within reachable weapon engagement radius instead of spawning 60m away out of sight
    const anchorShotgun = resolveSectorAwareTargetAnchor("range", 1, 5, 0, 10, "shotgun", false);
    const anchorSniper = resolveSectorAwareTargetAnchor("range", 1, 5, 0, 10, "sniper", false);
    const dShotgun = Math.hypot(anchorShotgun.x - 0, anchorShotgun.z - 10);
    const dSniper = Math.hypot(anchorSniper.x - 0, anchorSniper.z - 10);
    assert.ok(dShotgun < dSniper, "Shotgun spawns closer to player than sniper on the same distant wave");
    assert.ok(dSniper <= 24, "Even sniper targets stay inside reachable sightline distance");
  });

  it("2. scales radar dynamically (Zoom-aware Radar) and computes exact compass bearing to active sector", () => {
    const closePoints = [{ x: 0, z: -2, kind: "target" as const }];
    const farPoints = [{ x: 0, z: -28, kind: "target" as const }];

    const baseRange = computeDynamicRadarRange("nexus", closePoints, 0, 6, false, { x: 0, z: -4 });
    const farRange = computeDynamicRadarRange("nexus", farPoints, 0, 6, false, { x: 0, z: -30 });
    const scopedRange = computeDynamicRadarRange("nexus", closePoints, 0, 6, true, { x: 0, z: -12 });

    assert.ok(farRange > baseRange, "Radar automatically widens when targets or active sector are farther away");
    assert.ok(scopedRange > baseRange, "Scoping expands forward radar range");
    assert.ok(farRange <= 42 && baseRange >= 14);

    // Compass bearing checks (yaw=0 faces -Z)
    const ahead = computeSectorCompassMarker(0, 0, 10, 0, -10);
    assert.strictEqual(ahead.arrow, "▲");
    assert.strictEqual(ahead.aligned, true);
    assert.strictEqual(ahead.distanceM, 20);

    const toRight = computeSectorCompassMarker(0, 0, 0, 15, 0);
    assert.strictEqual(toRight.arrow, "►");
    assert.strictEqual(toRight.aligned, false);

    const toLeft = computeSectorCompassMarker(0, 0, 0, -15, 0);
    assert.strictEqual(toLeft.arrow, "◄");

    // Atomic HUD components remain wrapped in React.memo
    assert.ok(typeof HudSectorNav === "object" && "$$typeof" in HudSectorNav);
    assert.ok(typeof HudStatusBar === "object" && "$$typeof" in HudStatusBar);
  });

  it("3. tunes SPRINT_MULT (1.65), Dash cooldown (3.2s) and applies Speed Boost Strips impulse across all 8 maps", () => {
    assert.strictEqual(SPRINT_MULT, 1.65);
    assert.strictEqual(DEFAULT_DASH_COOLDOWN_MS, 3200);

    const basePerks = computePerkModifiers([]);
    assert.strictEqual(basePerks.dashCooldownMs, 3200);

    const b = makeDummyBridge();
    b.dashCooldownMs = 0;
    const triggered = triggerTacticalDash(b, 0, -1, 1000);
    assert.strictEqual(triggered, true);
    assert.strictEqual(b.dashCdUntil, 4200);

    for (const mapId of VALID_MAPS) {
      const strips = getMapSpeedStrips(mapId);
      assert.ok(strips.length >= 3, `${mapId} must define >= 3 Speed Boost Strips`);
    }

    const rangeStrip = getMapSpeedStrips("range")[0]!;
    b.jumpY = rangeStrip.y ?? 0;
    b.vel.x = 0;
    b.vel.z = -2;
    const boosted = applySpeedBoostStrips(b, rangeStrip.x, rangeStrip.z, "range", 5000);
    assert.strictEqual(boosted, true);
    assert.ok(Math.hypot(b.vel.x, b.vel.z) >= rangeStrip.boostSpeed - 0.1);
    assert.strictEqual(b.speedBoostUntil, 5650);
  });

  it("4. enforces the strict <= 200-line ceiling on every Phase 4 created and modified file", () => {
    const phase4Files = [
      "src/components/book/games/fps/sector-navigation.ts",
      "src/components/book/games/fps/speed-boost-strips.ts",
      "src/components/book/games/fps/scene/sector-guiding-beacons.tsx",
      "src/components/book/games/fps/hud/hud-sector-nav.tsx",
      "src/components/book/games/fps/hud/hud-status-bar.tsx",
      "src/components/book/games/fps/hud/hud-reference-utils.ts",
      "src/components/book/games/fps/hud/fps-dynamic-hud-layer.tsx",
      "src/components/book/games/fps/hud-radar.tsx",
      "src/components/book/games/fps/constants.ts",
      "src/components/book/games/fps/perks.ts",
      "src/components/book/games/fps/physics-maneuvers.ts",
      "src/components/book/games/fps/physics.ts",
      "src/components/book/games/fps/types-bridge.ts",
      "src/components/book/games/fps/hooks/fps-bridge-init.ts",
      "src/components/book/games/fps/hooks/use-fps-dynamic-hud.ts",
      "src/components/book/games/fps/scene/targets.tsx",
      "src/components/book/games/fps/scene/world.tsx",
      "src/components/book/games/fps/sector-nav-v13-phase4.test.ts",
    ];
    for (const rel of phase4Files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
