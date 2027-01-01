/**
 * train-arena-instancing.ts — منطق خالص تجمیع هندسهٔ واگن‌ها، نرده‌های نارنجی و ریل‌های نقشهٔ قطار آلپ (`FPS v13 Phase 2`)
 * تجمیع تمام ۶ واگن کناری (بدنه، نوار سفید، ۱۸ دریچهٔ سقف، ۳۶ پنجره) و ۲۰ نردهٔ ایمنی در ۶ `InstancedMesh` (کاهش ~۱۲۶ Draw Call به ۶).
 */

import * as THREE from "three";

export const RAIL_HANDLES_Z: ReadonlyArray<number> = [-52.0, -40.0, -28.0, -16.0, -4.0, 8.0];
export const FLANK_CAR_Z: ReadonlyArray<number> = [-50.5, -37.2, -23.9, -10.6, 2.7];
export const FLANK_CAR_X: ReadonlyArray<number> = [-21.4, 21.4];
export const CAR_HATCH_ZS: ReadonlyArray<number> = [-3.0, 0.0, 3.0];
export const CAR_WIN_ZS: ReadonlyArray<number> = [-4.2, -2.5, -0.8, 0.9, 2.6, 4.3];
export const STEEL_RAIL_XS: ReadonlyArray<number> = [-19.6, -18.4, 18.4, 19.6];

export const TRAIN_BATCH_COUNTS = {
  carBodies: FLANK_CAR_Z.length * FLANK_CAR_X.length, // 10
  carStripes: FLANK_CAR_Z.length * FLANK_CAR_X.length, // 10
  carHatches: FLANK_CAR_Z.length * FLANK_CAR_X.length * CAR_HATCH_ZS.length, // 30
  carWindows: FLANK_CAR_Z.length * FLANK_CAR_X.length * CAR_WIN_ZS.length, // 60
  handrailBars: RAIL_HANDLES_Z.length * 2 + FLANK_CAR_Z.length * FLANK_CAR_X.length * 2, // 32
  handrailPosts: (RAIL_HANDLES_Z.length * 2 + FLANK_CAR_Z.length * FLANK_CAR_X.length * 2) * 2, // 64
  steelRails: STEEL_RAIL_XS.length, // 4
  sleepers: 76,
} as const;

export interface TrainCarInstancedRefs {
  carBody: THREE.InstancedMesh | null;
  carStripe: THREE.InstancedMesh | null;
  carHatch: THREE.InstancedMesh | null;
  carWindow: THREE.InstancedMesh | null;
  handrailBar: THREE.InstancedMesh | null;
  handrailPost: THREE.InstancedMesh | null;
  steelRail: THREE.InstancedMesh | null;
  sleeper: THREE.InstancedMesh | null;
}

const _dummy = new THREE.Object3D();

function finalizeInstanced(mesh: THREE.InstancedMesh | null, count: number): void {
  if (!mesh) return;
  mesh.count = count;
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

/** پر کردن ۶ `InstancedMesh` برای تمام واگن‌ها و نرده‌های ایمنی + ریل و تراورس (کاهش ~۱۲۶ Draw Call به ۶) */
export function populateTrainCarAndRailInstances(refs: TrainCarInstancedRefs): number {
  let carIdx = 0;
  let hatchIdx = 0;
  let winIdx = 0;
  let barIdx = 0;
  let postIdx = 0;

  const pushHandrail = (x: number, y: number, z: number, length: number) => {
    const half = length * 0.5;
    _dummy.position.set(x, y + 0.46, z);
    _dummy.rotation.set(Math.PI / 2, 0, 0);
    _dummy.scale.set(1, length, 1);
    _dummy.updateMatrix();
    refs.handrailBar?.setMatrixAt(barIdx++, _dummy.matrix);

    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.position.set(x, y + 0.23, z - half);
    _dummy.updateMatrix();
    refs.handrailPost?.setMatrixAt(postIdx++, _dummy.matrix);

    _dummy.position.set(x, y + 0.23, z + half);
    _dummy.updateMatrix();
    refs.handrailPost?.setMatrixAt(postIdx++, _dummy.matrix);
  };

  for (const rz of RAIL_HANDLES_Z) {
    pushHandrail(-17.8, 1.5, rz, 3.2);
    pushHandrail(17.8, 1.5, rz, 3.2);
  }

  for (const cz of FLANK_CAR_Z) {
    for (const cx of FLANK_CAR_X) {
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);

      _dummy.position.set(cx, 1.32, cz);
      _dummy.updateMatrix();
      refs.carBody?.setMatrixAt(carIdx, _dummy.matrix);

      _dummy.position.set(cx, 0.68, cz);
      _dummy.updateMatrix();
      refs.carStripe?.setMatrixAt(carIdx, _dummy.matrix);
      carIdx += 1;

      for (const hz of CAR_HATCH_ZS) {
        _dummy.position.set(cx, 2.58, cz + hz);
        _dummy.updateMatrix();
        refs.carHatch?.setMatrixAt(hatchIdx++, _dummy.matrix);
      }

      for (const wz of CAR_WIN_ZS) {
        _dummy.position.set(cx, 1.48, cz + wz);
        _dummy.updateMatrix();
        refs.carWindow?.setMatrixAt(winIdx++, _dummy.matrix);
      }

      const railX = cx + (cx < 0 ? 1.22 : -1.22);
      pushHandrail(railX, 2.5, cz - 2.8, 2.2);
      pushHandrail(railX, 2.5, cz + 2.8, 2.2);
    }
  }

  STEEL_RAIL_XS.forEach((rx, i) => {
    _dummy.position.set(rx, 0.08, -23.0);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    refs.steelRail?.setMatrixAt(i, _dummy.matrix);
  });

  let sleeperIdx = 0;
  for (const side of [-19.0, 19.0]) {
    for (let r = 0; r < 38; r++) {
      _dummy.position.set(side, 0.04, -60 + r * 2.0);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      refs.sleeper?.setMatrixAt(sleeperIdx++, _dummy.matrix);
    }
  }

  finalizeInstanced(refs.carBody, carIdx);
  finalizeInstanced(refs.carStripe, carIdx);
  finalizeInstanced(refs.carHatch, hatchIdx);
  finalizeInstanced(refs.carWindow, winIdx);
  finalizeInstanced(refs.handrailBar, barIdx);
  finalizeInstanced(refs.handrailPost, postIdx);
  finalizeInstanced(refs.steelRail, STEEL_RAIL_XS.length);
  finalizeInstanced(refs.sleeper, sleeperIdx);

  return carIdx + hatchIdx + winIdx + barIdx + postIdx;
}
