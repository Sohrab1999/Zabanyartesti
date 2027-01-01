/**
 * world-boss-opt.test.ts — تست‌های واحد فازهای `V6-OPT-1.4`، `DoD V6-OPT-1`، `V6-OPT-2.1`، `V6-OPT-2.2` و `V6-OPT-2.3`
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { updateV5WorldInteractables } from "./scene/world-frame";
import { animateBossGroup, createHexShieldMaterial } from "./scene/boss-logic";
import {
  SHARED_CORE_GEO,
  SHARED_CORE_MAT,
  SHARED_HIT_MAT,
  SHARED_HIT_SPHERE_GEO,
  SHARED_INNER_RING_GEO,
  SHARED_INNER_RING_MAT,
  SHARED_LABEL_PLANE_GEO,
  SHARED_OUTER_RING_GEO,
  SHARED_STAND_GEO,
  SHARED_STAND_MAT,
} from "./scene/target-shared-pool";
import {
  PERIMETER_WALLS,
  SHARED_UNIT_BOX_GEO,
  freezeStaticHierarchy,
  populateArenaStaticBoxInstances,
} from "./scene/world-static-props";
import { WEAPON_SHARED_GEOMETRIES } from "./scene/viewmodel-meshes";
import { TARGET_R } from "./constants";
import type { SceneBridge } from "./types";
import type { MapLayout } from "./layouts";

describe("V6-OPT-1.4 — Zero-Allocation World Interactables & Boss Hydra Orbs", () => {
  it("updateV5WorldInteractables updates crates, cryo barrels, and holo covers via layout arrays without Object.entries", () => {
    const crateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ emissiveIntensity: 0.4 }),
    );
    const cryoGroup = new THREE.Group();
    const holoWall = new THREE.Mesh(
      new THREE.BoxGeometry(2, 2, 0.2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45 }),
    );
    const tpRing = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.8, 16),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.88 }),
    );

    const layout: Pick<MapLayout, "destructibleCrates" | "cryoBarrels" | "holoCovers"> = {
      destructibleCrates: [{ id: "crate-1", x: 0, z: 0, w: 1, d: 1, h: 1 }],
      cryoBarrels: [{ id: "cryo-1", x: 2, z: -2 }],
      holoCovers: [{ id: "holo-1", switchX: -2, switchZ: -2, x: -2, z: -1, w: 2, d: 0.2, h: 2 }],
    };

    const bridge = {
      crateStates: { "crate-1": { hp: 1, broken: false } },
      cryoBarrelCooldowns: { "cryo-1": 2500 },
      holoCoverActiveUntil: { "holo-1": 5000 },
      teleportCdUntil: 0,
      landKick: 0,
      pos: { x: 0, z: 0 },
      jumpY: 0,
      laneK: 1,
    } as unknown as SceneBridge;

    updateV5WorldInteractables(
      bridge,
      layout,
      1000,
      2.0,
      { "crate-1": crateMesh },
      { "cryo-1": cryoGroup },
      { "holo-1": holoWall },
      [tpRing],
      null,
    );

    assert.strictEqual(crateMesh.visible, true);
    assert.ok((crateMesh.material as THREE.MeshStandardMaterial).emissiveIntensity > 0.5);
    assert.strictEqual(cryoGroup.visible, false);
    assert.strictEqual(holoWall.visible, true);

    bridge.crateStates["crate-1"] = { hp: 0, broken: true };
    updateV5WorldInteractables(
      bridge,
      layout,
      6000,
      3.0,
      { "crate-1": crateMesh },
      { "cryo-1": cryoGroup },
      { "holo-1": holoWall },
      [tpRing],
      null,
    );

    assert.strictEqual(crateMesh.visible, false);
    assert.strictEqual(cryoGroup.visible, true);
    assert.strictEqual(holoWall.visible, false);
  });

  it("animateBossGroup mutates persistent hydraOrbs array elements in-place without allocating temporary arrays", () => {
    const bossGroup = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial();
    const shieldDome = new THREE.Mesh();
    const shieldMat = createHexShieldMaterial();
    const orb0 = new THREE.Mesh();
    const orb1 = new THREE.Mesh();
    const orb2 = new THREE.Mesh();
    const persistentHydraOrbs: ReadonlyArray<THREE.Mesh | null> = Object.freeze([orb0, orb1, orb2]);

    animateBossGroup(
      bossGroup,
      coreMat,
      shieldDome,
      shieldMat,
      null,
      null,
      null,
      persistentHydraOrbs,
      null,
      1.5,
      2,
      "hydra",
      0,
      0.3,
      0,
    );

    assert.strictEqual(bossGroup.visible, true);
    assert.strictEqual(orb0.visible, true);
    assert.strictEqual(orb1.visible, true);
    assert.strictEqual(orb2.visible, false);
    assert.ok(Math.hypot(orb0.position.x, orb0.position.z) > 0.5);
  });
});

describe("V6-OPT-2.1, V6-OPT-2.2 & V6-OPT-2.3 — GPU Resource Pooling, Instanced Static Boxes & Frozen Matrices", () => {
  it("exposes singleton shared geometries and materials for target drones and weapon meshes", () => {
    assert.strictEqual(SHARED_HIT_SPHERE_GEO.parameters.radius, TARGET_R * 1.25);
    assert.strictEqual(SHARED_OUTER_RING_GEO.parameters.radius, TARGET_R);
    assert.strictEqual(SHARED_INNER_RING_GEO.parameters.radius, TARGET_R * 0.74);
    assert.strictEqual(SHARED_CORE_GEO.parameters.radius, 0.38);
    assert.strictEqual(SHARED_LABEL_PLANE_GEO.parameters.width, 2.35);
    assert.strictEqual(SHARED_STAND_GEO.parameters.height, 1.1);
    assert.strictEqual(SHARED_HIT_MAT.depthWrite, false);
    assert.ok(SHARED_INNER_RING_MAT instanceof THREE.MeshStandardMaterial);
    assert.ok(SHARED_CORE_MAT instanceof THREE.MeshStandardMaterial);
    assert.ok(SHARED_STAND_MAT instanceof THREE.MeshStandardMaterial);
    assert.ok(WEAPON_SHARED_GEOMETRIES.shotgunBarrel instanceof THREE.CylinderGeometry);
    assert.ok(WEAPON_SHARED_GEOMETRIES.tracerCyl instanceof THREE.CylinderGeometry);
  });

  it("populates 2 InstancedMeshes for perimeter walls + layout.boxes and freezes static hierarchy matrices", () => {
    const boxes: MapLayout["boxes"] = [
      { x: -3, z: 2, w: 1.5, d: 1.5, h: 1.1, kind: "crate" }, // walkable (h <= 1.25)
      { x: 3, z: 2, w: 1.2, d: 1.2, h: 2.4, kind: "pillar" }, // non-walkable
    ];
    const bodyMesh = new THREE.InstancedMesh(
      SHARED_UNIT_BOX_GEO,
      new THREE.MeshStandardMaterial(),
      PERIMETER_WALLS.length + boxes.length,
    );
    const rimMesh = new THREE.InstancedMesh(
      SHARED_UNIT_BOX_GEO,
      new THREE.MeshStandardMaterial(),
      boxes.length,
    );

    const { bodyCount, rimCount } = populateArenaStaticBoxInstances(
      bodyMesh,
      rimMesh,
      { boxes },
      { wallColor: "#334155", accentColor: "#38bdf8" },
    );

    assert.strictEqual(bodyCount, PERIMETER_WALLS.length + 2);
    assert.strictEqual(bodyMesh.count, 6);
    assert.strictEqual(rimCount, 1);
    assert.strictEqual(rimMesh.count, 1);
    assert.strictEqual(bodyMesh.matrixAutoUpdate, false);
    assert.strictEqual(rimMesh.matrixAutoUpdate, false);
    assert.ok(bodyMesh.instanceColor !== null);

    const root = new THREE.Group();
    const child = new THREE.Mesh();
    child.position.set(4, 2, -1);
    root.add(child);
    const frozenCount = freezeStaticHierarchy(root);
    assert.strictEqual(frozenCount, 2);
    assert.strictEqual(root.matrixAutoUpdate, false);
    assert.strictEqual(child.matrixAutoUpdate, false);
    assert.strictEqual(child.matrix.elements[12], 4);
  });
});
