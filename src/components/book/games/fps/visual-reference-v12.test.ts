import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { MAPS } from "./maps";
import { WEAPONS } from "./weapons";
import { buildGroundPbrTextures, buildHazardStripeTexture, buildWallPbrTextures } from "./scene/pbr-textures";
import { resolveHorizonPalette } from "./scene/world-static-logic";
import {
  SHARED_BOT_BODY_GEO,
  SHARED_BOT_EYE_CYAN_MAT,
  SHARED_BOT_PURPLE_MAT,
} from "./scene/target-shared-pool";
import { WEAPON_SHARED_GEOMETRIES } from "./scene/viewmodel-meshes";
import { DEFAULT_BURST_PALETTE } from "./scene/world-burst-logic";
import {
  buildCompassTicks,
  computeHealthSegments,
  yawToCompassHeading,
} from "./hud/hud-reference-utils";

describe("FPS v12 Reference Visual Overhaul", () => {
  it("MAPS.range locks sunny Alpine Train palette and daylight sky/fog/metal roles", () => {
    const r = MAPS.range;
    assert.equal(r.skyTop, "#2b86e6");
    assert.equal(r.groundA, "#64bd47");
    assert.equal(r.wallColor, "#2570c7");
    assert.equal(r.accentColor, "#f26f1d");

    const horizon = resolveHorizonPalette(r);
    assert.equal(horizon.peakColor, "#58b346");
    assert.equal(horizon.capColor, "#98dc66");
  });

  it("range PBR textures produce glossy riveted train panels, sunlit meadow grass, and cached hazard stripes", () => {
    const ground = buildGroundPbrTextures(MAPS.range);
    const wall = buildWallPbrTextures(MAPS.range);
    const hazardA = buildHazardStripeTexture();
    const hazardB = buildHazardStripeTexture();

    assert.equal(ground.map.colorSpace, THREE.SRGBColorSpace);
    assert.equal(ground.bumpMap.colorSpace, THREE.NoColorSpace);
    assert.ok(wall.roughness <= 0.4);
    assert.ok(wall.metalness >= 0.4);
    assert.equal(hazardA, hazardB);
    assert.equal(hazardA.colorSpace, THREE.SRGBColorSpace);
  });

  it("Purple Sphere-Bot shared pool provides glossy purple body and emissive cyan eyes", () => {
    assert.ok(SHARED_BOT_BODY_GEO instanceof THREE.SphereGeometry);
    assert.equal(SHARED_BOT_PURPLE_MAT.color.getHexString(), "7646bd");
    assert.equal(SHARED_BOT_EYE_CYAN_MAT.emissive.getHexString(), "2ef2ff");
    assert.ok(SHARED_BOT_EYE_CYAN_MAT.emissiveIntensity >= 1.2);
  });

  it("Viewmodel blaster exposes ceramic white/orange/cyan palette, cyan energy cell, and armored blue-gloved left hand geometries", () => {
    assert.equal(WEAPONS.rifle.bodyColor, "#eef2f8");
    assert.equal(WEAPONS.rifle.accentColor, "#f26f1d");
    assert.equal(WEAPONS.rifle.tracerColor, "#2ef2ff");
    assert.ok(WEAPON_SHARED_GEOMETRIES.energyCell instanceof THREE.CylinderGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.sideDrum instanceof THREE.CylinderGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.glovePalm instanceof THREE.BoxGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.wristCuff instanceof THREE.CylinderGeometry);
    assert.ok(DEFAULT_BURST_PALETTE.includes("#ff7a18"));
    assert.ok(DEFAULT_BURST_PALETTE.includes("#2596ff"));
  });

  it("HUD reference helpers compute live compass ticks and 10-segment orange health bar accurately", () => {
    assert.equal(yawToCompassHeading(0), 0);
    const northTicks = buildCompassTicks(0);
    assert.equal(northTicks.length, 5);
    assert.equal(northTicks[2]?.label, "N");
    assert.equal(northTicks[2]?.isCenter, true);
    assert.equal(northTicks[3]?.label, "15");

    const fullHp = computeHealthSegments(3, 3, 10);
    assert.deepEqual(fullHp, { pct: 100, filled: 10, low: false });

    const lowHp = computeHealthSegments(1, 4, 10);
    assert.equal(lowHp.pct, 25);
    assert.equal(lowHp.filled, 3);
    assert.equal(lowHp.low, true);
  });
});
