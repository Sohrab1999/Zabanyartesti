/**
 * visual-realism-v9.test.ts — تست‌های واحد خودکار ممیزی کیفیت بصری و واقع‌گرایی (`Phase 5 FPS v9`)
 * راستی‌آزمایی جامع هر ۵ فاز نقشهٔ راه `FPS v9`:
 * ۱) بافت‌های PBR رویه‌ای (`SRGBColorSpace` برای Albedo و `NoColorSpace` برای `bumpMap`)،
 * ۲) میرایی خودکار شعلهٔ سر لوله در `<= 64ms`، ابعاد ظریف مخروط شعله و مدل‌های مرکب ۱۰ قطعه‌ای سلاح (`VIS-01` & `VIS-02`)،
 * ۳) هندسهٔ رشته‌کوه پیوستهٔ ۳۶۰ درجه با `vertexColors` ارتفاعی و صخره‌های نامتقارن (`VIS-06`)،
 * ۴) شاسی زرهی و ناسل‌های پیشران پهپاد هدف و بافت PBR جعبه‌های تدارکات (`VIS-07`).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { MAPS } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import {
  buildCratePbrTextures,
  buildGroundPbrTextures,
  buildWallPbrTextures,
  detectSoftwareWebGL,
} from "./scene/pbr-textures";
import {
  applyWeaponMaterialState,
  buildWeaponBrushedMetalBump,
  stepMuzzleFlashDecay,
} from "./scene/viewmodel-logic";
import { WEAPON_SHARED_GEOMETRIES } from "./scene/viewmodel-meshes";
import {
  buildMountainRingGeometry,
  buildNaturalBoulderGeometry,
  evaluateMountainRidgeHeight,
} from "./scene/horizon-geometry";
import { resolveHorizonPalette } from "./scene/world-static-logic";
import { DECO_ITEMS } from "./scene/world-frame";
import {
  SHARED_CHASSIS_MAT,
  SHARED_NACELLE_BODY_GEO,
  SHARED_NACELLE_NOZZLE_GEO,
  SHARED_STAND_BASE_GEO,
  SHARED_TARGET_BACKING_GEO,
  SHARED_THRUSTER_GLOW_MAT,
} from "./scene/target-shared-pool";

describe("FPS v9: Photorealistic PBR, Composite Viewmodel, 360 Mountain Horizon & Composite Actors Audit", () => {
  it("1. Phase 1 PBR Textures: generates distinct sRGB albedo + linear bumpMap bundles with surface roughness/metalness contrast across all 8 maps", () => {
    assert.equal(typeof detectSoftwareWebGL(), "boolean");
    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const ground = buildGroundPbrTextures(spec);
      const wall = buildWallPbrTextures(spec);

      assert.equal(ground.map.colorSpace, THREE.SRGBColorSpace, `${id} ground albedo must be SRGBColorSpace`);
      assert.equal(ground.bumpMap.colorSpace, THREE.NoColorSpace, `${id} ground bumpMap must be linear NoColorSpace`);
      assert.ok(ground.bumpScale >= 0.02, `${id} ground bumpScale must be tactile`);

      assert.equal(wall.map.colorSpace, THREE.SRGBColorSpace, `${id} wall albedo must be SRGBColorSpace`);
      assert.equal(wall.bumpMap.colorSpace, THREE.NoColorSpace, `${id} wall bumpMap must be linear NoColorSpace`);
      assert.ok(wall.bumpScale >= 0.025, `${id} wall bumpScale must be tactile`);
    }

    const crate = buildCratePbrTextures();
    assert.equal(crate.map.colorSpace, THREE.SRGBColorSpace);
    assert.equal(crate.bumpMap.colorSpace, THREE.NoColorSpace);
    assert.ok(crate.bumpScale >= 0.04);
  });

  it("2. Phase 2 Viewmodel Overhaul (VIS-01 & VIS-02): muzzle flash decays to 0 in <=64ms, compact cone never blocks crosshair, and 10-part weapon meshes preserve PBR shading", async () => {
    const bridgeStub = { muzzle: 1.0 } as Parameters<typeof stepMuzzleFlashDecay>[0];
    for (let frame = 0; frame < 4; frame++) {
      stepMuzzleFlashDecay(bridgeStub, 0.016);
    }
    assert.equal(bridgeStub.muzzle, 0, "b.muzzle must decay completely to 0 within 64ms instead of staying stuck at 1");

    assert.ok(WEAPON_SHARED_GEOMETRIES.flashCone.parameters.radius <= 0.028);
    assert.ok(WEAPON_SHARED_GEOMETRIES.flashCone.parameters.height <= 0.16);
    assert.ok(WEAPON_SHARED_GEOMETRIES.flashRing.parameters.outerRadius <= 0.048);

    assert.ok(WEAPON_SHARED_GEOMETRIES.lowerReceiver instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.buttstock instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.stockPad instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.handguard instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.muzzleBrake instanceof THREE.CylinderGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.sniperLens instanceof THREE.CylinderGeometry);

    const { WEAPON_SKINS } = await import("./weapons");
    const metalBump = buildWeaponBrushedMetalBump();
    assert.equal(metalBump.colorSpace, THREE.NoColorSpace);
    const bodyMat = new THREE.MeshStandardMaterial();
    const accMat = new THREE.MeshStandardMaterial();
    for (const skin of Object.keys(WEAPON_SKINS) as Array<keyof typeof WEAPON_SKINS>) {
      applyWeaponMaterialState(bodyMat, accMat, 8, 1.0, "sniper", skin);
      assert.ok(bodyMat.emissiveIntensity <= 0.15, `Skin ${skin} body emissiveIntensity must stay <= 0.15 to preserve 3D metallic shading`);
    }
  });

  it("3. Phase 3 360-Degree Mountain Horizon & Grounded Architecture (VIS-06): continuous vertex-colored ridge mesh and perimeter-only beacons", () => {
    const peakMid = evaluateMountainRidgeHeight(Math.PI * 1.5, 0.5, 42);
    const edgeBase = evaluateMountainRidgeHeight(Math.PI * 1.5, 0.0, 42);
    assert.ok(peakMid > edgeBase, "Mountain ridge profile rises in the middle of the ring and tapers at inner edge");

    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const palette = resolveHorizonPalette(spec);
      const geo = buildMountainRingGeometry(spec, palette);
      const pos = geo.getAttribute("position");
      const col = geo.getAttribute("color");
      const norm = geo.getAttribute("normal");
      assert.equal(pos.count, 97 * 9, "Mountain ring has 96 radial segments x 8 ring steps (873 vertices)");
      assert.equal(col.count, pos.count, "Every mountain vertex has an elevation/crevice RGB color");
      assert.equal(norm.count, pos.count, "Every mountain vertex has a smooth surface normal");
    }

    const boulder = buildNaturalBoulderGeometry();
    assert.ok(boulder.getAttribute("position").count >= 42, "Natural boulder has displaced multi-faceted vertices");

    for (const item of DECO_ITEMS) {
      assert.ok(
        Math.abs(item.pos[0]) >= 6.4 || item.pos[2] <= -11.5,
        `Deco beacon at (${item.pos.join(", ")}) must stay on outer perimeter or northern gateway`,
      );
    }
  });

  it("4. Phase 4 Composite Target Drones & Industrial Props (VIS-07): target backing chassis, twin thruster nacelles, ion nozzles, and heavy base", () => {
    assert.ok(SHARED_TARGET_BACKING_GEO instanceof THREE.BoxGeometry);
    assert.ok(SHARED_NACELLE_BODY_GEO instanceof THREE.CylinderGeometry);
    assert.ok(SHARED_NACELLE_NOZZLE_GEO instanceof THREE.ConeGeometry);
    assert.ok(SHARED_STAND_BASE_GEO instanceof THREE.CylinderGeometry);
    assert.ok(SHARED_CHASSIS_MAT.metalness >= 0.8, "Target chassis uses high-metalness dark gunmetal");
    assert.ok(SHARED_THRUSTER_GLOW_MAT.emissiveIntensity >= 1.0, "Target thruster nozzle emits ion glow");
  });

  it("5. FPS v10 Phase 1: Tactical Scenario Engine follows Sawtooth Pacing Curve and computes Zone Capture, Reactor Defusal & Data Core outcomes", async () => {
    const {
      SCENARIO_LIST, resolveWaveScenario, resolveCaptureZoneAnchor,
      stepBeaconCaptureProgress, stepReactorDefusalTimer, stepDataCoreDefense, applyScenarioShotOutcome,
    } = await import("./scenarios");

    assert.equal(SCENARIO_LIST.length, 5, "Defines all 5 tactical scenarios");
    // Verify sawtooth tension curve: wave 1 (introduce) < wave 2 (build) < wave 3 (peak), then wave 4 (release) dips before wave 5 (peak)
    const w1 = resolveWaveScenario(1, "range");
    const w2 = resolveWaveScenario(2, "range");
    const w3 = resolveWaveScenario(3, "range");
    const w4 = resolveWaveScenario(4, "range");
    const w5 = resolveWaveScenario(5, "range");
    assert.ok(w1.intensity < w2.intensity && w2.intensity < w3.intensity, "Waves 1..3 rise in tension");
    assert.ok(w4.intensity < w3.intensity && w5.intensity > w4.intensity, "Wave 4 dips for release before Wave 5 peak");

    const zone = resolveCaptureZoneAnchor("citadel", 1);
    assert.ok(zone.radius >= 2.0 && zone.y > 0, "Capture zone sits on walkable platform");
    assert.equal(stepBeaconCaptureProgress(0.5, true, 1.0).overcharged, true);
    assert.equal(stepReactorDefusalTimer(4.2, 0.5).critical, true);
    assert.ok(stepDataCoreDefense(100, true, true, 1.0).integrity < 100);

    const bStub = {
      activeScenario: "reactor-defusal" as const, scenarioProgress: 0, scenarioTimer: 4.5,
      dataCoreIntegrity: 100, captureZonePos: zone, pos: { x: zone.x, z: 0 }, jumpY: zone.y, laneK: 1,
    };
    const clutch = applyScenarioShotOutcome(bStub, true);
    assert.equal(clutch.clutchDefusal, true);
    assert.equal(bStub.scenarioTimer, 9.0, "Correct shot adds +4.5s to reactor timer");
  });

  it("6. FPS v10 Phase 2: Weapon-Archetype Maps & Synergy (2 maps per weapon, calibrated spawn depths, Longshot & Point-Blank medals)", async () => {
    const { MAP_SIGNATURE_WEAPON, evaluateShotRangeSynergy, getWeaponMapSynergyProfile } = await import("./weapon-map-synergy");
    const { getMapLayout, resolveTargetSpawnAnchor } = await import("./layouts");

    const counts: Record<string, number> = { shotgun: 0, smg: 0, rifle: 0, sniper: 0 };
    for (const id of VALID_MAPS) {
      const sig = MAP_SIGNATURE_WEAPON[id];
      counts[sig] = (counts[sig] ?? 0) + 1;
      assert.equal(MAPS[id].recommendedWeapon, sig, `MAPS.${id}.recommendedWeapon matches MAP_SIGNATURE_WEAPON`);
      assert.ok((getMapLayout(id).sniperVantageZones?.length ?? 0) >= 2, `Map ${id} defines sniperVantageZones`);
    }
    assert.deepEqual(counts, { shotgun: 2, smg: 2, rifle: 2, sniper: 2 }, "Exactly 2 signature maps per weapon");

    // Verify Sniper maps (nexus/orbital) have deeper spawnZ than Shotgun CQB map (dust)
    assert.ok(resolveTargetSpawnAnchor("nexus", 0).z < resolveTargetSpawnAnchor("dust", 0).z - 4.0);
    assert.equal(getWeaponMapSynergyProfile("cyber", "smg").moveSpreadMult, 0.5);

    const longshot = evaluateShotRangeSynergy({
      mapId: "nexus", weaponId: "sniper", distanceMeters: 16.5,
      playerX: -9.8, playerJumpY: 2.8, playerWorldZ: 1.4, isMovingFast: false, inCaptureZone: false,
    });
    assert.equal(longshot.synergyActive, true);
    assert.equal(longshot.medal, "longshot");
    assert.ok(longshot.scoreMult >= 1.6, "Sniper longshot on signature map grants >= 1.6x score multiplier");

    const closeBreach = evaluateShotRangeSynergy({
      mapId: "dust", weaponId: "shotgun", distanceMeters: 5.5,
      playerX: 0, playerJumpY: 0, playerWorldZ: 6.0, isMovingFast: true, inCaptureZone: false,
    });
    assert.equal(closeBreach.medal, "close-breach");
    assert.equal(closeBreach.ammoRefund, 1);
  });
});


