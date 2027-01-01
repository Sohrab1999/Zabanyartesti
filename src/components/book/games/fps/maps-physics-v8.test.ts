import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { LAYOUTS, getMapLayout, hasLineOfSight, resolveTargetSpawnAnchor } from "./layouts";
import { BASE_Z, groundHeightAt, resolveHorizontal, stepPlayer } from "./physics";
import { populateArenaStaticBoxInstances } from "./scene/world-static-logic";
import { resolveTargetElevationClearance } from "./scene/target-frame-logic";
import { MAPS } from "./maps";
import { makeDummyBridge } from "./fps-logic.test";

describe("FPS v8 Phases 1–3: 3D Elevation-Aware LoS, Overhead Bridges, Classic Maps & 2-Story Arenas", () => {
  it("1. SYS-MAP-01: hasLineOfSight blocks enemy LoS behind tall walkable 2nd-floor structures on ground and clears on top", () => {
    const dustLayout = getMapLayout("dust");
    const groundBlocked = hasLineOfSight(-7.8, 0, -7.8, 7.0, dustLayout, undefined, 0, 0);
    assert.equal(groundBlocked, false, "Tall walkable 2nd-floor structure blocks drone LoS when player is on ground");

    const topClear = hasLineOfSight(-7.8, 0, -7.8, 4.6, dustLayout, undefined, 0, 2.45);
    assert.equal(topClear, true, "Standing on top of the 2nd-floor balcony has clear LoS");
  });

  it("2. SYS-MAP-07: Overhead bridges (bottomY > 0) allow walking underneath at ground level and walking on top at bridge height", () => {
    const citadelLayout = getMapLayout("citadel");
    const underpass = resolveHorizontal(0, 1.2, "citadel", 0);
    assert.equal(underpass.x, 0);
    assert.equal(underpass.wz, 1.2, "Player at jumpY=0 walks freely underneath overhead bridge");
    assert.equal(groundHeightAt(0, 1.2, 0, citadelLayout), 0, "Ground under bridge remains at y=0");

    const midAirBlocked = resolveHorizontal(0, 1.2, "citadel", 0.5);
    assert.notEqual(midAirBlocked.wz, 1.2, "Bridge deck blocks horizontal movement at deck elevation");

    const onBridge = resolveHorizontal(0, 1.2, "citadel", 2.25);
    assert.equal(onBridge.x, 0);
    assert.equal(onBridge.wz, 1.2);
    assert.equal(groundHeightAt(0, 1.2, 2.25, citadelLayout), 2.25, "Bridge supports player at h=2.25m");
  });

  it("3. Overhead bridge InstancedMesh renders deck thickness (h - bottomY) and elevated JumpPads support directional boost", () => {
    const citadelLayout = getMapLayout("citadel");
    const bodyMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial(),
      32,
    );
    populateArenaStaticBoxInstances(bodyMesh, null, citadelLayout, MAPS.citadel);

    const mat = new THREE.Matrix4();
    bodyMesh.getMatrixAt(4 + 10, mat);
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    mat.decompose(pos, quat, scale);
    assert.ok(scale.y < 0.6, `Bridge deck thickness (${scale.y}) is thin (h - bottomY), leaving underpass open`);
    assert.ok(pos.y > 1.8, `Bridge deck center Y (${pos.y}) is elevated above underpass`);

    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
    const b = makeDummyBridge();
    b.mapId = "orbital";
    b.pos.x = 0;
    b.pos.z = 5.8 - BASE_Z;
    b.jumpY = 0;
    b.jumpVy = 0;
    stepPlayer(b, cam, 62, 0, 0.016, 1000);
    assert.ok(b.jumpVy > 7.5 && b.jumpVy < 11.5, "Calibrated orbital jump pad launches cleanly without ceiling overflow");
  });

  it("4. SYS-MAP-03: All 8 maps define explicit bounds with zero back dead-zone overflow", () => {
    for (const map of Object.values(LAYOUTS)) {
      assert.ok(map.bounds, `Map ${map.id} must define explicit bounds`);
      assert.ok(map.bounds.maxZ <= 6.0, `Map ${map.id} maxZ (${map.bounds.maxZ}) eliminates back dead-zone`);
      assert.ok(map.bounds.minZ <= -8.0, `Map ${map.id} minZ (${map.bounds.minZ}) provides forward arena depth`);
    }
  });

  it("5. Phase 2 (SYS-MAP-02): All 5 classic maps provide intermediate climb steps (h <= 1.9m) to 2nd-floor balconies and non-walkable anti-drone pillars", () => {
    const classicIds = ["range", "arch", "snow", "dust", "cyber"] as const;
    for (const id of classicIds) {
      const layout = getMapLayout(id);
      const nonWalkablePillars = layout.boxes.filter((bx) => !bx.walkable && bx.h >= 2.8);
      assert.ok(nonWalkablePillars.length >= 2, `Map ${id} must have >= 2 tall anti-drone cover pillars`);

      const midClimbSteps = layout.boxes.filter((bx) => bx.walkable && bx.h >= 0.8 && bx.h <= 1.9);
      assert.ok(midClimbSteps.length >= 4, `Map ${id} must provide intermediate climb steps to high balconies`);
    }

    const cyberLayout = getMapLayout("cyber");
    assert.equal(hasLineOfSight(-2.3, -0.8, 0, 7.0, cyberLayout), true, "Cyber left-center target sightline is unobstructed");
    assert.equal(hasLineOfSight(2.3, -0.8, 0, 7.0, cyberLayout), true, "Cyber right-center target sightline is unobstructed");
  });

  it("6. Phase 2: arch and cyber teleporters transport player directly onto top of 2nd-floor balconies (targetY)", () => {
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
    const b = makeDummyBridge();
    b.mapId = "arch";
    const tpL = LAYOUTS.arch.teleporters![0]!;
    b.pos.x = tpL.x;
    b.pos.z = tpL.z - BASE_Z;
    b.jumpY = 0;
    stepPlayer(b, cam, 62, 0, 0.016, 5000);
    assert.equal(b.pos.x, tpL.targetX);
    assert.equal(b.jumpY, 2.35, "Arch teleporter places player on top of 2.35m second-floor balcony");
  });

  it("7. Phase 3: orbital has 2.8m command deck, citadel & nexus open ground corridors under bridges, and nexus-cryo-3 has clear LoS", () => {
    // Orbital 2.8m command deck with open underpass (bottomY: 1.85)
    const orbitalLayout = getMapLayout("orbital");
    const cmdDeck = orbitalLayout.boxes.find((bx) => bx.h === 2.8 && bx.walkable);
    assert.ok(cmdDeck, "Orbital defines walkable 2.8m command deck matching maxElevation");
    assert.equal(resolveHorizontal(0, 1.4, "orbital", 0).wz, 1.4, "Player walks freely under orbital command deck");
    assert.equal(groundHeightAt(0, 1.4, 2.8, orbitalLayout), 2.8, "Player stands on top of orbital 2.8m command deck");

    // Citadel spawnZones have elevated y >= 3.1m for clear sightlines from both ground and 2nd floor
    for (let lane = 0; lane < 4; lane++) {
      const anchor = resolveTargetSpawnAnchor("citadel", lane, false);
      assert.ok(anchor.y >= 3.1, `Citadel lane ${lane} y (${anchor.y}) is elevated for clear two-story visibility`);
    }

    // Nexus left & right bridges (x = ±5.4, z = 1.4) allow ground passage underneath
    assert.equal(resolveHorizontal(-5.4, 1.4, "nexus", 0).wz, 1.4, "Nexus left bridge underpass is open on ground");
    assert.equal(resolveHorizontal(5.4, 1.4, "nexus", 0).wz, 1.4, "Nexus right bridge underpass is open on ground");

    // Nexus 3rd cryo barrel is in a tactical position outside the central staircase block
    const nexusLayout = getMapLayout("nexus");
    const cryo3 = nexusLayout.cryoBarrels![2]!;
    assert.ok(Math.abs(cryo3.x) >= 3.0, "nexus-cryo-3 is positioned in the open flank corridor, not hidden behind central block");
    assert.equal(hasLineOfSight(cryo3.x, cryo3.z, -5.4, 4.0, nexusLayout), true, "nexus-cryo-3 has clear LoS through underpass");
  });

  it("8. Phase 3: resolveTargetElevationClearance prevents moving/dodging targets from sinking into 2nd-floor structures", () => {
    const citadelLayout = getMapLayout("citadel");
    // Directly above citadel central bridge (x: 0, z: 1.2, h: 2.25), a low rawY (e.g. 2.1) is lifted above bridge + stand
    const clearedY = resolveTargetElevationClearance(0, 2.1, 1.2, citadelLayout);
    assert.ok(clearedY >= 2.25 + 1.1, `Target Y (${clearedY}) is lifted safely above 2.25m bridge deck`);
  });
});
