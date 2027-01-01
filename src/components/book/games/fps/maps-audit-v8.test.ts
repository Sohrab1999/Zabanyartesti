/**
 * maps-audit-v8.test.ts — تست‌های واحد خودکار ممیزی هندسی و بصری ۸ نقشهٔ بازی شوتر (`Phase 4 FPS v8`)
 * تضمین می‌کند برای هر ۸ نقشه (`range`, `arch`, `snow`, `dust`, `cyber`, `orbital`, `citadel`, `nexus`):
 * ۱) هیچ هدفی داخل سازه‌ها فرو نمی‌رود،
 * ۲) تمام سکوهای طبقهٔ دوم مسیر صعود معتبر دارند (`SYS-MAP-02`),
 * ۳) خط دید پهپاد پشت سنگرهای هر ۸ نقشه مسدود می‌شود (`SYS-MAP-01`),
 * ۴) رنگ راهنمای سکوها (`tint === "accent"`), پالت افق (`citadel`/`nexus`) و عدم تداخل صخره‌ها (`SYS-MAP-04..06`).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TARGET_R } from "./constants";
import { MAPS } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import { getMapLayout, hasLineOfSight, isBoxWalkable, resolveTargetSpawnAnchor } from "./layouts";
import { resolveTargetElevationClearance } from "./scene/target-frame-logic";
import { resolveBoxInstanceColor, resolveHorizonPalette } from "./scene/world-static-logic";
import { buildCratePbrTextures, buildGroundPbrTextures, buildWallPbrTextures, detectSoftwareWebGL } from "./scene/pbr-textures";
import { ROCK_SPOTS, TUFT_SPOTS } from "./scene/world-horizon";
import { buildSnowData } from "./scene/world-frame";
import * as THREE from "three";

describe("FPS v8 & v9: Comprehensive 8-Map Geometric, Reachability & PBR Realism Audit", () => {
  it("1. Zero Target Clipping Audit: no target spawnZone or moving target sinks inside any MapBox across all 8 maps", () => {
    for (const id of VALID_MAPS) {
      const layout = getMapLayout(id);
      for (let lane = 0; lane < 4; lane++) {
        for (const isGolden of [false, true]) {
          const anchor = resolveTargetSpawnAnchor(id, lane, isGolden);
          for (const dx of [-1.2, 0, 1.2]) {
            for (const dy of [-0.42, 0, 0.42]) {
              const x = anchor.x + dx;
              const z = anchor.z;
              const y = resolveTargetElevationClearance(x, anchor.y + dy, z, layout);
              for (const bx of layout.boxes) {
                const hw = bx.hw ?? bx.w * 0.5;
                const hd = bx.hd ?? bx.d * 0.5;
                if (Math.abs(x - bx.x) < hw + TARGET_R && Math.abs(z - bx.z) < hd + TARGET_R) {
                  assert.ok(y >= bx.h + TARGET_R + 0.5, `Map ${id} lane ${lane} target clips into box h=${bx.h}`);
                }
              }
            }
          }
        }
      }
    }
  });

  it("2. 2nd-Floor Platform Reachability Audit (SYS-MAP-02): every high walkable platform (h > 1.64m) has a valid climb path", () => {
    for (const id of VALID_MAPS) {
      const layout = getMapLayout(id);
      const walkableBoxes = layout.boxes.filter((bx) => isBoxWalkable(bx));
      const highPlatforms = walkableBoxes.filter((bx) => bx.h > 1.64);
      assert.ok(highPlatforms.length >= 2, `Map ${id} must have >= 2 elevated platforms`);

      for (const highBx of highPlatforms) {
        const hasStepNeighbor = walkableBoxes.some(
          (step) =>
            step !== highBx &&
            highBx.h - step.h > 0 &&
            highBx.h - step.h <= 1.25 &&
            Math.hypot(highBx.x - step.x, highBx.z - step.z) <= 5.6,
        );
        const hasJumpPadAccess = layout.jumpPads.some(
          (jp) => Math.hypot(highBx.x - jp.x, highBx.z - jp.z) <= 5.5,
        );
        const hasTeleporterAccess = (layout.teleporters ?? []).some(
          (tp) =>
            tp.targetY !== undefined &&
            tp.targetY >= highBx.h - 0.1 &&
            Math.hypot(highBx.x - tp.targetX, highBx.z - tp.targetZ) <= 2.5,
        );
        assert.ok(
          hasStepNeighbor || hasJumpPadAccess || hasTeleporterAccess,
          `Map ${id} platform at (${highBx.x}, ${highBx.z}, h=${highBx.h}) must be reachable`,
        );
      }
    }
  });

  it("3. Enemy Drone Cover Audit (SYS-MAP-01): every map provides tall solid cover that blocks 3D Line-of-Sight on ground", () => {
    for (const id of VALID_MAPS) {
      const layout = getMapLayout(id);
      const solidCoverBoxes = layout.boxes.filter((bx) => bx.h >= 1.85 && (bx.bottomY ?? 0) === 0);
      assert.ok(solidCoverBoxes.length >= 2, `Map ${id} must have >= 2 solid cover structures`);

      const cover = solidCoverBoxes.find((bx) => bx.h >= 2.2) ?? solidCoverBoxes[0]!;
      const droneZ = cover.z - (cover.hd ?? cover.d * 0.5) - 1.5;
      const playerZ = cover.z + (cover.hd ?? cover.d * 0.5) + 1.5;
      const losOnGround = hasLineOfSight(cover.x, droneZ, cover.x, playerZ, layout, undefined, 0, 0);
      assert.equal(losOnGround, false, `Map ${id} cover at (${cover.x}, ${cover.z}) must block drone LoS`);
    }
  });

  it("4. Visual Readability & Scenery Audit (SYS-MAP-04, SYS-MAP-05, SYS-MAP-06): accent tint, horizon palettes, snow span & rock clearance", () => {
    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const layout = getMapLayout(id);
      const plainColor = resolveBoxInstanceColor({ walkable: false }, spec);
      const accentColor = resolveBoxInstanceColor({ walkable: true, tint: "accent" }, spec);
      assert.notEqual(plainColor.getHexString(), accentColor.getHexString());

      for (const [rx, rz, rs] of ROCK_SPOTS) {
        for (const bx of layout.boxes) {
          const overlaps = Math.abs(rx - bx.x) < (bx.hw ?? bx.w * 0.5) + rs && Math.abs(rz - bx.z) < (bx.hd ?? bx.d * 0.5) + rs;
          assert.equal(overlaps, false, `Rock at (${rx}, ${rz}) clips into box in map ${id}`);
        }
      }
      for (const [tx, tz] of TUFT_SPOTS) {
        for (const bx of layout.boxes) {
          const overlaps = Math.abs(tx - bx.x) < (bx.hw ?? bx.w * 0.5) + 0.2 && Math.abs(tz - bx.z) < (bx.hd ?? bx.d * 0.5) + 0.2;
          assert.equal(overlaps, false, `Tuft at (${tx}, ${tz}) clips into box in map ${id}`);
        }
      }
    }

    const citadelPal = resolveHorizonPalette(MAPS.citadel);
    const nexusPal = resolveHorizonPalette(MAPS.nexus);
    const rangePal = resolveHorizonPalette(MAPS.range);
    assert.notEqual(citadelPal.peakColor, rangePal.peakColor);
    assert.notEqual(nexusPal.peakColor, rangePal.peakColor);

    const snow = buildSnowData(true, 90)!;
    assert.ok(Math.max(...snow.map((s) => Math.abs(s.x))) >= 14);
  });

  it("5. FPS v9 Phase 1: pbr-textures generates sRGB Albedo + Linear BumpMap bundles with module caching for all 8 maps", () => {
    assert.equal(typeof detectSoftwareWebGL(), "boolean");
    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const groundPbr = buildGroundPbrTextures(spec);
      const wallPbr = buildWallPbrTextures(spec);
      assert.equal(groundPbr.map.colorSpace, THREE.SRGBColorSpace);
      assert.equal(groundPbr.bumpMap.colorSpace, THREE.NoColorSpace);
      assert.equal(wallPbr.map.colorSpace, THREE.SRGBColorSpace);
      assert.equal(wallPbr.bumpMap.colorSpace, THREE.NoColorSpace);
      assert.equal(buildGroundPbrTextures(spec), groundPbr);
      assert.equal(buildWallPbrTextures(spec), wallPbr);
    }
    const cratePbr = buildCratePbrTextures();
    assert.equal(cratePbr.map.colorSpace, THREE.SRGBColorSpace);
    assert.equal(cratePbr.bumpMap.colorSpace, THREE.NoColorSpace);
  });

  it("6. FPS v9 Phase 2 (VIS-01 & VIS-02): stepMuzzleFlashDecay clears muzzle flash in <70ms, WEAPON_SHARED_GEOMETRIES provides 10-part composite parts, and applyWeaponMaterialState clamps emissive", async () => {
    const { stepMuzzleFlashDecay, buildWeaponBrushedMetalBump, applyWeaponMaterialState } = await import("./scene/viewmodel-logic");
    const { WEAPON_SHARED_GEOMETRIES } = await import("./scene/viewmodel-meshes");

    const b = { muzzle: 1.0 } as Parameters<typeof stepMuzzleFlashDecay>[0];
    for (let i = 0; i < 4; i++) stepMuzzleFlashDecay(b, 0.016);
    assert.equal(b.muzzle, 0, "Muzzle flash decays completely to 0 within 64ms");

    assert.ok(WEAPON_SHARED_GEOMETRIES.flashCone.parameters.radius <= 0.03);
    assert.ok(WEAPON_SHARED_GEOMETRIES.flashRing.parameters.outerRadius <= 0.05);
    assert.ok(WEAPON_SHARED_GEOMETRIES.lowerReceiver instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.buttstock instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.muzzleBrake instanceof THREE.CylinderGeometry);

    const bump = buildWeaponBrushedMetalBump();
    assert.equal(bump.colorSpace, THREE.NoColorSpace);
    const bodyMat = new THREE.MeshStandardMaterial();
    const accMat = new THREE.MeshStandardMaterial();
    applyWeaponMaterialState(bodyMat, accMat, 6, 1.0, "sniper", "emerald");
    assert.ok(bodyMat.emissiveIntensity <= 0.15, "Weapon body emissiveIntensity is clamped to preserve 3D PBR shading");
  });

  it("7. FPS v9 Phase 3 (VIS-06): buildMountainRingGeometry produces 360-degree vertex-colored terrain ridges and DECO_ITEMS stay outside central lanes", async () => {
    const { buildMountainRingGeometry, buildNaturalBoulderGeometry } = await import("./scene/horizon-geometry");
    const { DECO_ITEMS } = await import("./scene/world-frame");

    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const pal = resolveHorizonPalette(spec);
      const geo = buildMountainRingGeometry(spec, pal);
      const pos = geo.getAttribute("position");
      const col = geo.getAttribute("color");
      const norm = geo.getAttribute("normal");
      assert.ok(pos && pos.count > 800, `Mountain ring for ${id} has high-density vertices`);
      assert.ok(col && col.count === pos.count, `Mountain ring for ${id} has elevation vertex colors`);
      assert.ok(norm && norm.count === pos.count, `Mountain ring for ${id} has computed normals`);
      assert.equal(buildMountainRingGeometry(spec, pal), geo, "Mountain ring geometry is cached");
    }
    const boulder = buildNaturalBoulderGeometry();
    assert.ok(boulder.getAttribute("normal").count > 30);
    for (const d of DECO_ITEMS) {
      assert.ok(Math.abs(d.pos[0]) >= 6.4 || d.pos[2] <= -11.5, "Deco beacons stay on perimeter or overhead arch");
    }
  });
});


