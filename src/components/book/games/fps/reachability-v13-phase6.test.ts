/**
 * reachability-v13-phase6.test.ts — تست‌های خودکار گراف دسترسی و عدم Soft-Lock (`FPS v13 Phase 6`)
 * الگوی اسکیل `level-design`: راستی‌آزمایی برای هر ۸ Mega-Arena:
 * ۱) تمام سکوهای قابل‌صعود (طبقات ۱ تا ۳، پل‌های هوایی، برج‌ها) با `MAX_JUMP_H`، پله، `JumpPad` یا `Teleporter` قابل‌دسترسی‌اند
 * ۲) تمام زون‌های نام‌گذاری‌شده و نقاط دیدبانی (`sniperVantageZones`) قابل‌دسترسی و درون `bounds` قرار دارند
 * ۳) هیچ `spawnZone` یا لنگر هدف موج‌ها داخل جعبه‌های برخورد یا خارج از `bounds` قرار نمی‌گیرد
 * ۴) صفر تداخل بین دکورهای جدید رویه‌ای (`-90..90m`)، صخره‌های افق و درختان قطار با جعبه‌های فیزیکی
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LAYOUTS } from "./layouts";
import { BASE_Z } from "./physics";
import { resolveSectorAwareTargetAnchor } from "./sector-navigation";
import type { MapId } from "./types";
import {
  MAX_JUMP_H,
  SINGLE_JUMP_H,
  auditMapReachability,
} from "./level-reachability-audit";

const ALL_MAPS: MapId[] = ["range", "arch", "snow", "dust", "cyber", "orbital", "citadel", "nexus"];

describe("FPS v13 Phase 6 — 8-Map Reachability Graph & No-Softlock Verification", () => {
  it("1. confirms every walkable platform (1st, 2nd & 3rd floor) is BFS-reachable from ground across all 8 maps", () => {
    assert.ok(SINGLE_JUMP_H > 0.85 && MAX_JUMP_H > 1.65, "Jump kinematics must reflect real JUMP_V & GRAVITY");

    for (const id of ALL_MAPS) {
      const report = auditMapReachability(id, LAYOUTS[id]);
      assert.ok(report.walkableCount >= 4, `${id} should have multiple walkable platforms`);
      assert.deepEqual(
        report.unreachablePlatforms,
        [],
        `${id} has unreachable/soft-locked platforms: ${report.unreachablePlatforms.join(", ")}`,
      );
      assert.equal(report.reachableWalkableCount, report.walkableCount);
    }
  });

  it("2. confirms every named sector and elevated sniper vantage zone is reachable and inside playable bounds", () => {
    for (const id of ALL_MAPS) {
      const report = auditMapReachability(id, LAYOUTS[id]);
      assert.deepEqual(
        report.unreachableSectors,
        [],
        `${id} has out-of-bounds/unreachable sectors: ${report.unreachableSectors.join(", ")}`,
      );
      assert.deepEqual(
        report.unreachableVantages,
        [],
        `${id} has unreachable sniper vantage zones: ${report.unreachableVantages.join(", ")}`,
      );
    }
  });

  it("3. confirms zero spawnZone or wave-sector target anchor clips inside solid boxes or exits playable bounds", () => {
    for (const id of ALL_MAPS) {
      const layout = LAYOUTS[id];
      const report = auditMapReachability(id, layout);
      assert.deepEqual(
        report.invalidSpawnZones,
        [],
        `${id} has invalid spawnZones: ${report.invalidSpawnZones.join(", ")}`,
      );

      const b = layout.bounds!;
      const worldMinZ = BASE_Z + b.minZ;
      const worldMaxZ = BASE_Z + b.maxZ;
      for (let wave = 1; wave <= 6; wave++) {
        for (let lane = 0; lane < 4; lane++) {
          const anchor = resolveSectorAwareTargetAnchor(id, lane, wave, 0, BASE_Z, "rifle", false);
          assert.ok(
            anchor.x >= b.minX - 1.5 && anchor.x <= b.maxX + 1.5 && anchor.z >= worldMinZ - 1.5 && anchor.z <= worldMaxZ + 1.5,
            `${id} wave ${wave} lane ${lane} target anchor (${anchor.x.toFixed(1)},${anchor.z.toFixed(1)}) outside bounds`,
          );
          for (const bx of layout.boxes) {
            const hw = bx.hw ?? bx.w * 0.5;
            const hd = bx.hd ?? bx.d * 0.5;
            const overXZ = Math.abs(anchor.x - bx.x) < hw && Math.abs(anchor.z - bx.z) < hd;
            if (overXZ) {
              assert.ok(
                anchor.y >= bx.h + 0.85,
                `${id} wave ${wave} lane ${lane} anchor y=${anchor.y.toFixed(2)} clips inside box h=${bx.h}`,
              );
            }
          }
        }
      }
    }
  });

  it("4. confirms zero collision between all procedural perimeter props (-90..90m), horizon scenery, train foliage, and physical boxes", () => {
    for (const id of ALL_MAPS) {
      const report = auditMapReachability(id, LAYOUTS[id]);
      assert.deepEqual(
        report.decorBoxCollisions,
        [],
        `${id} has decor-box collisions: ${report.decorBoxCollisions.slice(0, 5).join(", ")}`,
      );
      assert.equal(report.ok, true, `${id} full reachability & no-softlock audit must pass`);
    }
  });
});
