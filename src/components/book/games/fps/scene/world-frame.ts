/**
 * World Frame Logic — توابع خالص حلقهٔ فریم برای انیمیشن ذرات برف/دکور و اشیای تعاملی میدان (`ArenaProps`).
 */

import * as THREE from "three";
import { SceneBridge } from "../types";
import { BASE_Z } from "../physics";
import { PICKUP_META, pickupInRange } from "../pickups";
import type { MapLayout } from "../layouts";

export const DECO_ITEMS: Array<{ pos: [number, number, number]; scale: number }> = [
  { pos: [-12.4, 0.23, -5.2], scale: 0.72 },
  { pos: [12.4, 0.23, -5.2], scale: 0.72 },
  { pos: [-12.4, 0.23, 2.4], scale: 0.72 },
  { pos: [12.4, 0.23, 2.4], scale: 0.72 },
  { pos: [-10.8, 0.23, -12.6], scale: 0.78 },
  { pos: [10.8, 0.23, -12.6], scale: 0.78 },
  { pos: [-13.2, 0.23, -11.8], scale: 0.8 },
  { pos: [-6.4, 0.23, -13.2], scale: 0.74 },
  { pos: [6.4, 0.23, -13.2], scale: 0.74 },
];

/** گسترش شعاع بارش برف (`x: -16..16, z: -15..11`) متناسب با ابعاد جدید نقشه (`SYS-MAP-06`) */
export function buildSnowData(
  hasSnow: boolean | undefined,
  snowCount: number,
): Array<{ x: number; y: number; z: number; sp: number }> | null {
  if (!hasSnow) return null;
  const out: Array<{ x: number; y: number; z: number; sp: number }> = [];
  for (let i = 0; i < snowCount; i++) {
    out.push({
      x: ((i * 73) % 32) - 16,
      y: ((i * 41) % 85) / 10 + 0.5,
      z: ((i * 29) % 26) - 15,
      sp: 0.7 + (i % 5) * 0.25,
    });
  }
  return out;
}

export function buildStarsGeometry(
  hasStars: boolean | undefined,
  count: number,
): THREE.BufferGeometry | null {
  if (!hasStars) return null;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (((i * 97) % 60) - 30) * 1.1;
    pos[i * 3 + 1] = ((i * 53) % 18) + 5;
    pos[i * 3 + 2] = -((i * 37) % 28) - 8;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return g;
}

export function animateDecoAndSnowInstances(
  decoMesh: THREE.InstancedMesh | null,
  decoCount: number,
  snowMesh: THREE.InstancedMesh | null,
  snowData: Array<{ x: number; y: number; z: number; sp: number }> | null,
  hasSnow: boolean | undefined,
  t: number,
  dt: number,
  dummy: THREE.Object3D,
): void {
  if (decoMesh) {
    for (let i = 0; i < decoCount && i < DECO_ITEMS.length; i++) {
      const it = DECO_ITEMS[i]!;
      dummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
      dummy.rotation.set(0, t * 0.25 + i, 0);
      dummy.scale.setScalar(it.scale);
      dummy.updateMatrix();
      decoMesh.setMatrixAt(i, dummy.matrix);
    }
    decoMesh.instanceMatrix.needsUpdate = true;
  }

  if (hasSnow && snowMesh && snowData) {
    for (let i = 0; i < snowData.length; i++) {
      const f = snowData[i]!;
      f.y -= dt * f.sp;
      if (f.y < 0.1) f.y = 8.5;
      dummy.position.set(f.x + Math.sin(t + i) * 0.15, f.y, f.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      snowMesh.setMatrixAt(i, dummy.matrix);
    }
    snowMesh.instanceMatrix.needsUpdate = true;
  }
}

export function updateV5WorldInteractables(
  b: SceneBridge,
  layout: Pick<MapLayout, "destructibleCrates" | "cryoBarrels" | "holoCovers">,
  nowMs: number,
  t: number,
  crateMeshes: Record<string, THREE.Mesh | null>,
  cryoMeshes: Record<string, THREE.Group | null>,
  holoWallMeshes: Record<string, THREE.Mesh | null>,
  tpRings: Array<THREE.Mesh | null>,
  landRing: THREE.Mesh | null,
): void {
  const crates = layout.destructibleCrates;
  for (let i = 0, n = crates ? crates.length : 0; i < n; i++) {
    const id = crates![i]!.id;
    const mesh = crateMeshes[id];
    if (!mesh) continue;
    const st = b.crateStates[id];
    const broken = st?.broken === true;
    mesh.visible = !broken;
    if (!broken) {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = st && st.hp === 1 ? 0.52 + Math.sin(t * 16) * 0.18 : 0.04;
    }
  }

  const barrels = layout.cryoBarrels;
  for (let i = 0, n = barrels ? barrels.length : 0; i < n; i++) {
    const id = barrels![i]!.id;
    const grp = cryoMeshes[id];
    if (!grp) continue;
    grp.visible = nowMs >= (b.cryoBarrelCooldowns[id] ?? 0);
    if (grp.visible) grp.rotation.y = t * 1.4;
  }

  const covers = layout.holoCovers;
  for (let i = 0, n = covers ? covers.length : 0; i < n; i++) {
    const id = covers![i]!.id;
    const wall = holoWallMeshes[id];
    if (!wall) continue;
    const isActive = nowMs < (b.holoCoverActiveUntil[id] ?? 0);
    wall.visible = isActive;
    if (isActive) {
      (wall.material as THREE.MeshBasicMaterial).opacity = 0.42 + Math.sin(t * 12) * 0.12;
    }
  }

  const tpReady = nowMs >= b.teleportCdUntil;
  for (let i = 0; i < tpRings.length; i++) {
    const ring = tpRings[i];
    if (!ring) continue;
    ring.rotation.z = t * (tpReady ? 3.2 : 0.8);
    (ring.material as THREE.MeshBasicMaterial).opacity = tpReady ? 0.88 : 0.28;
  }

  if (landRing) {
    if (b.landKick > 0.03) {
      const baseZ = BASE_Z + (1 - b.laneK) * 4.2;
      landRing.visible = true;
      landRing.position.set(b.pos.x, b.jumpY + 0.05, baseZ + b.pos.z);
      const scale = 0.6 + (0.15 - Math.min(0.14, b.landKick)) * 14;
      landRing.scale.set(scale, scale, 1);
      (landRing.material as THREE.MeshBasicMaterial).opacity = Math.min(0.85, b.landKick * 6);
    } else {
      landRing.visible = false;
    }
  }
}

export function stepArenaPickup(
  b: SceneBridge | undefined,
  pg: THREE.Group | null,
  coreMat: THREE.MeshStandardMaterial | null,
  ringMat: THREE.MeshBasicMaterial | null,
  nowMs: number,
  t: number,
): void {
  if (!b || !pg) return;
  const pk = b.activePickup;
  if (pk && nowMs < pk.until) {
    pg.visible = true;
    pg.position.set(pk.x, 0.65 + Math.sin(t * 3.8) * 0.14, pk.z);
    pg.rotation.y = t * 2.2;
    const meta = PICKUP_META[pk.kind];
    if (coreMat) {
      coreMat.color.setHex(meta.colorHex);
      coreMat.emissive.setHex(meta.emissiveHex);
    }
    if (ringMat) ringMat.color.setHex(meta.colorHex);
    const px = b.pos.x;
    const pwz = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
    if (pickupInRange(px, pwz, pk, nowMs)) b.pickupTriggered = true;
  } else {
    pg.visible = false;
  }
}
