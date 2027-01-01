/**
 * shadow-lod-logic.ts — منطق خالص کالیبراسیون پویا دوربین سایه حول بازیکن،
 * سایهٔ تماسی سبک (Contact Blob Shadow) برای ربات‌ها/جعبه‌ها و خوشه‌بندی مکانی LOD + Frustum Culling (`FPS v13 Phase 2`).
 */

import * as THREE from "three";

export const SHADOW_FRUSTUM_HALF = 16;
export const SHADOW_SNAP_STEP = 1.5;
export const SECTOR_CELL_SIZE = 18;
export const SECTOR_LOD_NEAR_DIST = 34;
export const SECTOR_LOD_CULLED_DIST = 78;

export type SectorLodState = "high" | "low" | "culled";

export interface SpatialSectorCluster<T> {
  key: string;
  center: [number, number, number];
  radius: number;
  items: T[];
}

export interface SunShadowSnapState {
  snappedX: number;
  snappedZ: number;
  initialized: boolean;
}

const _projScreenMat = new THREE.Matrix4();
const _frustum = new THREE.Frustum();
const _testSphere = new THREE.Sphere();

export interface ShadowCameraTuning {
  frustumHalf: number;
  cameraFar: number;
  cameraNear: number;
}

/** کالیبراسیون پویای `shadow-camera-far` و `frustumHalf` برای تمرکز وضوح `2048×2048` در محدودهٔ نزدیک/میانه */
export function resolveShadowCameraTuning(
  quality: "high" | "low",
  isSoftwareGl: boolean,
  tier: number = 0,
): ShadowCameraTuning {
  if (quality === "high" && !isSoftwareGl && tier === 0) {
    return { frustumHalf: 13.5, cameraNear: 2.5, cameraFar: 38 };
  }
  return { frustumHalf: SHADOW_FRUSTUM_HALF, cameraNear: 2, cameraFar: 44 };
}

/**
 * کالیبره‌کردن موقعیت `DirectionalLight` و هدف آن حول بازیکن با اسنپ شبکه‌ای (`SHADOW_SNAP_STEP`)
 * جهت جلوگیری از لرزش لبه‌های سایه (Shadow Swimming) و حفظ وضوح سایه در نقشه‌های بزرگ.
 */
export function updateDynamicSunShadowFrustum(
  sun: THREE.DirectionalLight | null,
  playerWorldX: number,
  playerWorldZ: number,
  snapState: SunShadowSnapState,
  sunOffset: readonly [number, number, number] = [11, 18, 10],
  tuning?: ShadowCameraTuning,
): boolean {
  if (!sun) return false;
  if (tuning) {
    const cam = sun.shadow.camera as THREE.OrthographicCamera;
    if (cam.right !== tuning.frustumHalf || cam.far !== tuning.cameraFar) {
      cam.left = -tuning.frustumHalf;
      cam.right = tuning.frustumHalf;
      cam.top = tuning.frustumHalf;
      cam.bottom = -tuning.frustumHalf;
      cam.near = tuning.cameraNear;
      cam.far = tuning.cameraFar;
      cam.updateProjectionMatrix();
    }
  }
  const sx = Math.round(playerWorldX / SHADOW_SNAP_STEP) * SHADOW_SNAP_STEP;
  const sz = Math.round(playerWorldZ / SHADOW_SNAP_STEP) * SHADOW_SNAP_STEP;
  if (snapState.initialized && snapState.snappedX === sx && snapState.snappedZ === sz) {
    return false;
  }

  snapState.snappedX = sx;
  snapState.snappedZ = sz;
  snapState.initialized = true;

  sun.position.set(sx + sunOffset[0], sunOffset[1], sz + sunOffset[2]);
  sun.target.position.set(sx, 0, sz);
  sun.target.updateMatrixWorld();
  return true;
}

/** هندسهٔ مشترک دایره‌ای برای سایهٔ تماسی سبک (Contact Blob Shadow) زیر ربات‌ها و جعبه‌ها */
export const SHARED_CONTACT_SHADOW_GEO = new THREE.CircleGeometry(0.68, 16);

let _cachedContactMat: THREE.MeshBasicMaterial | null = null;

/** تولید یا بازیابی متریال مشترک سایهٔ تماسی با گرادیان نرم دایره‌ای (سازگار با محیط headless تست) */
export function getContactShadowMaterial(): THREE.MeshBasicMaterial {
  if (_cachedContactMat) return _cachedContactMat;
  let tex: THREE.CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, "rgba(7, 12, 22, 0.56)");
      grad.addColorStop(0.55, "rgba(7, 12, 22, 0.28)");
      grad.addColorStop(1, "rgba(7, 12, 22, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
    }
  }
  _cachedContactMat = new THREE.MeshBasicMaterial({
    map: tex,
    color: tex ? "#ffffff" : "#070c16",
    transparent: true,
    opacity: tex ? 0.92 : 0.36,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  return _cachedContactMat;
}

/** تقسیم آیتم‌های مکانی (سازه یا دکور) به خوشه‌های مکانی (`Sector Clusters`) با کرهٔ احاطه‌کنندهٔ دقیق */
export function partitionItemsIntoSectors<T extends { x: number; z: number; w?: number; h?: number; d?: number }>(
  items: ReadonlyArray<T>,
  cellSize = SECTOR_CELL_SIZE,
): SpatialSectorCluster<T>[] {
  const buckets = new Map<string, T[]>();
  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const cx = Math.floor(item.x / cellSize);
    const cz = Math.floor(item.z / cellSize);
    const key = `${cx}:${cz}`;
    const list = buckets.get(key);
    if (list) list.push(item);
    else buckets.set(key, [item]);
  }

  const clusters: SpatialSectorCluster<T>[] = [];
  for (const [key, list] of buckets.entries()) {
    let minX = Infinity, maxX = -Infinity, minY = 0, maxY = 1, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < list.length; i++) {
      const it = list[i]!;
      const hw = (it.w ?? 2) * 0.5;
      const hd = (it.d ?? 2) * 0.5;
      const topY = it.h ?? 2;
      if (it.x - hw < minX) minX = it.x - hw;
      if (it.x + hw > maxX) maxX = it.x + hw;
      if (topY > maxY) maxY = topY;
      if (it.z - hd < minZ) minZ = it.z - hd;
      if (it.z + hd > maxZ) maxZ = it.z + hd;
    }
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const radius = Math.max(2, Math.hypot(maxX - cx, maxY - cy, maxZ - cz));
    clusters.push({ key, center: [cx, cy, cz], radius, items: list });
  }
  return clusters;
}

/** ارزیابی وضعیت Frustum Culling و LOD برای هر خوشه بدون تخصیص شیء در حلقهٔ فریم */
export function evaluateSectorLodVisibility(
  camera: THREE.Camera,
  sectorCenter: readonly [number, number, number],
  sectorRadius: number,
  nearDist = SECTOR_LOD_NEAR_DIST,
  culledDist = SECTOR_LOD_CULLED_DIST,
): SectorLodState {
  camera.updateMatrixWorld();
  _projScreenMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  _frustum.setFromProjectionMatrix(_projScreenMat);

  _testSphere.center.set(sectorCenter[0], sectorCenter[1], sectorCenter[2]);
  _testSphere.radius = sectorRadius;

  if (!_frustum.intersectsSphere(_testSphere)) {
    return "culled";
  }

  const dx = camera.position.x - sectorCenter[0];
  const dy = camera.position.y - sectorCenter[1];
  const dz = camera.position.z - sectorCenter[2];
  const distFromEdge = Math.max(0, Math.hypot(dx, dy, dz) - sectorRadius);

  if (distFromEdge > culledDist) return "culled";
  return distFromEdge <= nearDist ? "high" : "low";
}
