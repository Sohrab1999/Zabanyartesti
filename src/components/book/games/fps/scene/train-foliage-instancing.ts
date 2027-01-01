/**
 * train-foliage-instancing.ts — پر کردن نمونه‌های درختان شاخه‌دار، چمنزار و گل‌های آلپ
 * همراه با تنوع رنگ و مقیاس (`setColorAt` ±12–15%) و کنترل زندهٔ `applyTrainDecorDensity` (`FPS v14 Phase 2`).
 */

import * as THREE from "three";

export const PINE_SPOTS: ReadonlyArray<[number, number, number]> = [
  [-27, -58, 1.2], [-31, -46, 1.35], [-26, -34, 1.15], [-33, -22, 1.25],
  [-27, -8, 1.15], [-32, 6, 1.25], [-28, 16, 1.2], [-36, -52, 1.35],
  [27, -56, 1.25], [32, -44, 1.2], [26, -30, 1.15], [33, -18, 1.3],
  [28, -4, 1.15], [31, 9, 1.25], [27, 17, 1.15], [36, -48, 1.35],
];

export const BROADLEAF_SPOTS: ReadonlyArray<[number, number, number]> = [
  [-26, -42, 1.15], [-30, -26, 1.25], [-26, -12, 1.1], [-34, 2, 1.15], [-27, 13, 1.05],
  [26, -40, 1.15], [30, -24, 1.2], [26, -10, 1.1], [34, 4, 1.15], [27, 14, 1.05],
];

export const FLOWER_SPOTS: ReadonlyArray<[number, number, number]> = Array.from({ length: 44 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const row = Math.floor(i / 2);
  const x = side * (25.5 + ((row * 7) % 13) * 0.95);
  const z = -60 + row * 3.5 + ((i * 5) % 3) * 0.55;
  const s = 0.78 + ((i * 11) % 5) * 0.14;
  return [x, z, s] as [number, number, number];
});

export const GRASS_SPOTS: ReadonlyArray<[number, number, number]> = Array.from({ length: 76 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const row = Math.floor(i / 2);
  const x = side * (24.8 + ((row * 13) % 14) * 0.92);
  const z = -62 + row * 2.18 + ((i * 3) % 3) * 0.48;
  const s = 0.85 + ((i * 7) % 6) * 0.085;
  return [x, z, s] as [number, number, number];
});

export interface TrainFoliageInstancedRefs {
  pineTrunk: THREE.InstancedMesh | null;
  pineLow: THREE.InstancedMesh | null;
  pineTop?: THREE.InstancedMesh | null;
  broadTrunk: THREE.InstancedMesh | null;
  broadCrown: THREE.InstancedMesh | null;
  flower: THREE.InstancedMesh | null;
  grass?: THREE.InstancedMesh | null;
}

const _dummy = new THREE.Object3D();
const _tint = new THREE.Color();

function seededUnit(idx: number, seed: number): number {
  const n = Math.sin(idx * 91.7 + seed * 47.3) * 43758.5453;
  return n - Math.floor(n);
}

/** تولید رنگ تنوعی قطعی (±12% تا ±15% در روشنایی و ته‌رنگ سبز/زرد) */
export function computeFoliageTint(
  baseHex: string,
  idx: number,
  seed: number,
  out: THREE.Color,
): THREE.Color {
  out.set(baseHex);
  const hueShift = (seededUnit(idx, seed) - 0.5) * 0.045;
  const lumScale = 0.86 + seededUnit(idx, seed + 19) * 0.28;
  out.offsetHSL(hueShift, (seededUnit(idx, seed + 37) - 0.5) * 0.08, 0);
  out.multiplyScalar(lumScale);
  return out;
}

function finalizeFoliage(mesh: THREE.InstancedMesh | null | undefined, count: number): void {
  if (!mesh) return;
  mesh.count = count;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export function populateTrainFoliageInstances(
  refs: TrainFoliageInstancedRefs,
  pineCount: number,
  broadCount: number,
  flowerCount: number,
  grassCount = GRASS_SPOTS.length,
): void {
  for (let i = 0; i < pineCount; i++) {
    const [x, z, s] = PINE_SPOTS[i]!;
    const yaw = i * 0.9;
    const tiltX = (seededUnit(i, 3) - 0.5) * 0.06;
    const scaleY = s * (0.9 + seededUnit(i, 7) * 0.24);
    _dummy.position.set(x, 0, z);
    _dummy.rotation.set(tiltX, yaw, 0);
    _dummy.scale.set(s, scaleY, s);
    _dummy.updateMatrix();
    refs.pineTrunk?.setMatrixAt(i, _dummy.matrix);
    refs.pineLow?.setMatrixAt(i, _dummy.matrix);
    refs.pineLow?.setColorAt(i, computeFoliageTint("#d8f0d8", i, 11, _tint));

    if (refs.pineTop) {
      _dummy.position.set(x, 4.05 * s, z);
      _dummy.scale.set(s * 0.72, s * 0.85, s * 0.72);
      _dummy.updateMatrix();
      refs.pineTop.setMatrixAt(i, _dummy.matrix);
    }
  }
  finalizeFoliage(refs.pineTrunk, pineCount);
  finalizeFoliage(refs.pineLow, pineCount);
  finalizeFoliage(refs.pineTop, pineCount);

  for (let i = 0; i < broadCount; i++) {
    const [x, z, s] = BROADLEAF_SPOTS[i]!;
    const scaleY = s * (0.88 + seededUnit(i, 13) * 0.26);
    _dummy.position.set(x, 0, z);
    _dummy.rotation.set((seededUnit(i, 17) - 0.5) * 0.05, i * 1.3, 0);
    _dummy.scale.set(s, scaleY, s);
    _dummy.updateMatrix();
    refs.broadTrunk?.setMatrixAt(i, _dummy.matrix);
    refs.broadCrown?.setMatrixAt(i, _dummy.matrix);
    refs.broadCrown?.setColorAt(i, computeFoliageTint("#eef8c8", i, 23, _tint));
  }
  finalizeFoliage(refs.broadTrunk, broadCount);
  finalizeFoliage(refs.broadCrown, broadCount);

  for (let i = 0; i < flowerCount; i++) {
    const [x, z, s] = FLOWER_SPOTS[i]!;
    _dummy.position.set(x, 0.14 * s, z);
    _dummy.rotation.set(0, i * 0.7, 0);
    _dummy.scale.set(s, s * 0.55, s);
    _dummy.updateMatrix();
    refs.flower?.setMatrixAt(i, _dummy.matrix);
    refs.flower?.setColorAt(i, computeFoliageTint("#fff1a8", i, 31, _tint));
  }
  finalizeFoliage(refs.flower, flowerCount);

  if (refs.grass) {
    const cappedGrass = Math.min(grassCount, GRASS_SPOTS.length);
    for (let i = 0; i < cappedGrass; i++) {
      const [x, z, s] = GRASS_SPOTS[i]!;
      _dummy.position.set(x, 0, z);
      _dummy.rotation.set(0, seededUnit(i, 41) * Math.PI * 2, 0);
      _dummy.scale.set(s * 1.05, s * (0.85 + seededUnit(i, 43) * 0.34), s * 1.05);
      _dummy.updateMatrix();
      refs.grass.setMatrixAt(i, _dummy.matrix);
      refs.grass.setColorAt(i, computeFoliageTint("#d6f5b0", i, 53, _tint));
    }
    finalizeFoliage(refs.grass, cappedGrass);
  }
}

/** اعمال ضریب تراکم دکور (`0.35` تا `1.0`) روی `InstancedMesh`ها بدون هیچ ری‌رندر ری‌اکتی */
export function applyTrainDecorDensity(
  refs: TrainFoliageInstancedRefs,
  basePine: number,
  baseBroad: number,
  baseFlower: number,
  density: number,
  baseGrass = GRASS_SPOTS.length,
): void {
  const k = Math.max(0.35, Math.min(1, density));
  const p = Math.max(2, Math.round(basePine * k));
  const b = Math.max(2, Math.round(baseBroad * k));
  const f = Math.max(4, Math.round(baseFlower * k));
  const g = Math.max(8, Math.round(baseGrass * k));
  if (refs.pineTrunk) refs.pineTrunk.count = p;
  if (refs.pineLow) refs.pineLow.count = p;
  if (refs.pineTop) refs.pineTop.count = p;
  if (refs.broadTrunk) refs.broadTrunk.count = b;
  if (refs.broadCrown) refs.broadCrown.count = b;
  if (refs.flower) refs.flower.count = f;
  if (refs.grass) refs.grass.count = g;
}
