import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { MAPS, MAP_LIST } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import {
  LAYOUTS,
  getMapLayout,
  isBoxWalkable,
  resolveTargetSpawnAnchor,
} from "./layouts";
import { groundHeightAt } from "./physics";
import {
  PERIMETER_WALLS,
  computePerimeterWalls,
} from "./scene/world-static-logic";
import {
  computeTargetBillboardYaw,
  stepTargetKinematics,
} from "./scene/target-frame-logic";
import { makeDummyBridge } from "./fps-logic.test";

describe("Phase 3: Multi-Zone Large Arenas, 2nd-Floor Platforms & 360 Target Billboard", () => {
  it("1. defines 8 playable maps including citadel and nexus with sizeLabel, zonesCount & maxElevation", () => {
    assert.equal(MAP_LIST.length, 8);
    assert.equal(VALID_MAPS.length, 8);
    assert.ok(VALID_MAPS.includes("citadel"));
    assert.ok(VALID_MAPS.includes("nexus"));

    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      assert.ok(spec, `MapSpec missing for ${id}`);
      assert.ok(spec.sizeLabel.length > 4);
      assert.ok(spec.zonesCount >= 3);
      assert.ok(spec.maxElevation >= 1.8);
    }

    assert.equal(MAPS.citadel.zonesCount, 5);
    assert.equal(MAPS.nexus.zonesCount, 6);
  });

  it("2. citadel and nexus have large >= 32m x 28m Mega-Arena bounds, stepped ramps & second-floor walkable balconies (h >= 2.2m)", () => {
    for (const id of ["citadel", "nexus"] as const) {
      const layout = getMapLayout(id);
      assert.ok(layout.bounds);
      assert.ok(layout.bounds.maxX - layout.bounds.minX >= 32);
      assert.ok(layout.bounds.maxZ - layout.bounds.minZ >= 28);

      const secondFloorBoxes = layout.boxes.filter(
        (bx) => isBoxWalkable(bx) && bx.h >= 2.2 && bx.h <= 2.85,
      );
      assert.ok(secondFloorBoxes.length >= 3, `${id} should have >= 3 second-floor balconies`);

      const rampSteps = layout.boxes.filter(
        (bx) => isBoxWalkable(bx) && bx.h >= 0.4 && bx.h <= 1.85,
      );
      assert.ok(rampSteps.length >= 4, `${id} should have stepped ramps`);
    }

    // Verify player can climb stepped ramps up to 2nd floor in citadel
    const citadel = LAYOUTS.citadel;
    let currentY = 0;
    const rampZ = [8.6, 6.8, 5.0, 3.2, 1.2];
    for (const z of rampZ) {
      const nextFloor = groundHeightAt(-6.5, z, currentY, citadel);
      assert.ok(nextFloor > currentY, `Should step up at z=${z}`);
      currentY = nextFloor;
    }
    assert.ok(currentY >= 2.2, "Player reached second-floor balcony height >= 2.2m");
  });

  it("3. computePerimeterWalls expands perimeter walls dynamically for large map bounds", () => {
    const defaultWalls = computePerimeterWalls(undefined);
    assert.equal(defaultWalls, PERIMETER_WALLS);

    const citadelWalls = computePerimeterWalls(LAYOUTS.citadel.bounds);
    assert.equal(citadelWalls.length, 4);
    assert.ok(citadelWalls[0]!.size[0] >= 34, "North/South wall span covers 32m width");
    assert.ok(citadelWalls[2]!.size[2] >= 30, "East/West wall span covers 28m depth");
  });

  it("4. resolveTargetSpawnAnchor & computeTargetBillboardYaw provide wide multi-elevation zones & 360 readability", () => {
    const z0 = resolveTargetSpawnAnchor("nexus", 0, false);
    const z3 = resolveTargetSpawnAnchor("nexus", 3, false);
    assert.ok(Math.abs(z3.x - z0.x) >= 18, "Nexus targets span wide across zones");
    assert.ok(z0.y >= 2.2 && z3.y >= 2.2, "Elevated target spawn zones");

    // Billboard faces player regardless of 360-degree position around target
    assert.ok(Math.abs(computeTargetBillboardYaw(0, 0, 0, 7) - 0) < 1e-6);
    assert.ok(Math.abs(computeTargetBillboardYaw(0, 0, 0, -7) - Math.PI) < 1e-6);
    assert.ok(Math.abs(computeTargetBillboardYaw(0, 0, 7, 0) - Math.PI * 0.5) < 1e-6);

    const b = makeDummyBridge();
    b.mapId = "nexus";
    const group = new THREE.Group();
    const cam = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    cam.position.set(-10, 2.8, -8);

    stepTargetKinematics(
      {
        group,
        outerRing: null,
        innerRing: null,
        core: null,
        projVec: new THREE.Vector3(),
        hintEntry: { id: "t-0", x: 0, y: 0, side: null, wx: z0.x, wz: z0.z },
      },
      { id: "t-0", label: " word ", isCorrect: true, laneIndex: 0 },
      b,
      cam,
      z0.x,
      z0.y,
      z0.z,
      1.0,
      1.0,
      0,
      0.016,
      1,
      false,
    );

    const expectedYaw = computeTargetBillboardYaw(
      group.position.x,
      group.position.z,
      cam.position.x,
      cam.position.z,
    );
    assert.ok(Math.abs(group.rotation.y - expectedYaw) < 1e-6);
  });
});
