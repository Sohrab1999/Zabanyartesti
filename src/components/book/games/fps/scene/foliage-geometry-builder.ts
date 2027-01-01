/**
 * foliage-geometry-builder.ts — سازندهٔ هندسهٔ درختان واقعی شاخه‌دار و چمنزار منحنی با `mergeGeometries`
 * از افزونهٔ رسمی `three/addons/utils/BufferGeometryUtils.js` (`FPS v14 Phase 2 · Item 2`).
 * - کاج آلپی: تنهٔ مخروطی + ۴ طبقه شاخهٔ افقی-آویزان + کارت‌های سوزن‌برگ
 * - پهن‌برگ: تنه + انشعاب سطح ۲ و ۳ شاخه‌ها + خوشهٔ کارت‌های برگ متقاطع
 * - چمنزار: ۳ صفحهٔ منحنی متقاطع با تقسیم‌بندی عمودی برای انحنای نرم باد
 */

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export interface BranchingTreeGeometries {
  woodGeo: THREE.BufferGeometry;
  foliageGeo: THREE.BufferGeometry;
  maxHeight: number;
}

export interface GrassTuftGeometryBundle {
  grassGeo: THREE.BufferGeometry;
  maxHeight: number;
}

let _pineTreeCache: BranchingTreeGeometries | null = null;
let _broadleafTreeCache: BranchingTreeGeometries | null = null;
let _grassTuftCache: GrassTuftGeometryBundle | null = null;

function normalizePart(raw: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = raw.index ? raw.toNonIndexed() : raw.clone();
  if (!geo.getAttribute("normal")) geo.computeVertexNormals();
  if (!geo.getAttribute("uv")) {
    const count = geo.getAttribute("position").count;
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  raw.dispose();
  return geo;
}

function makeBranchSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  rBottom: number,
  rTop: number,
  radialSegs = 5,
): THREE.BufferGeometry {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = Math.max(0.05, dir.length());
  const cyl = new THREE.CylinderGeometry(rTop, rBottom, len, radialSegs, 1);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5),
    quat,
    new THREE.Vector3(1, 1, 1),
  );
  cyl.applyMatrix4(mat);
  return normalizePart(cyl);
}

function makeLeafCard(
  center: THREE.Vector3,
  width: number,
  height: number,
  euler: THREE.Euler,
): THREE.BufferGeometry {
  const card = new THREE.PlaneGeometry(width, height, 1, 1);
  const mat = new THREE.Matrix4().compose(
    center,
    new THREE.Quaternion().setFromEuler(euler),
    new THREE.Vector3(1, 1, 1),
  );
  card.applyMatrix4(mat);
  return normalizePart(card);
}

/** ساخت درخت کاج آلپی واقعی با تنه، ۴ طبقه شاخه و کارت‌های سوزن‌برگ */
export function buildBranchingPineTree(): BranchingTreeGeometries {
  if (_pineTreeCache) return _pineTreeCache;

  const woodParts: THREE.BufferGeometry[] = [
    makeBranchSegment(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 5.4, 0), 0.28, 0.05, 6),
  ];
  const foliageParts: THREE.BufferGeometry[] = [];
  const whorls: ReadonlyArray<[number, number, number, number]> = [
    [1.45, 1.55, 5, 0.15],
    [2.5, 1.25, 5, 0.72],
    [3.55, 0.96, 4, 0.35],
    [4.45, 0.62, 4, 1.05],
  ];

  for (const [y, reach, count, phase] of whorls) {
    for (let i = 0; i < count; i++) {
      const ang = phase + (i / count) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      const start = new THREE.Vector3(0, y, 0);
      const end = new THREE.Vector3(dx * reach, y - 0.32, dz * reach);
      woodParts.push(makeBranchSegment(start, end, 0.075, 0.025, 4));

      const cardPos = new THREE.Vector3(dx * reach * 0.68, y - 0.16, dz * reach * 0.68);
      foliageParts.push(makeLeafCard(cardPos, reach * 1.15, reach * 1.05, new THREE.Euler(-0.98, ang + Math.PI * 0.5, 0, "YXZ")));
      foliageParts.push(makeLeafCard(cardPos.clone().add(new THREE.Vector3(0, 0.12, 0)), reach * 0.95, reach * 0.9, new THREE.Euler(-0.32, ang + 0.35, 0.24, "YXZ")));
    }
  }
  foliageParts.push(makeLeafCard(new THREE.Vector3(0, 5.35, 0), 1.0, 1.25, new THREE.Euler(0, 0, 0)));
  foliageParts.push(makeLeafCard(new THREE.Vector3(0, 5.35, 0), 1.0, 1.25, new THREE.Euler(0, Math.PI * 0.5, 0)));

  _pineTreeCache = {
    woodGeo: mergeGeometries(woodParts, false)!,
    foliageGeo: mergeGeometries(foliageParts, false)!,
    maxHeight: 5.9,
  };
  for (const g of woodParts) g.dispose();
  for (const g of foliageParts) g.dispose();
  return _pineTreeCache;
}

/** ساخت درخت پهن‌برگ واقعی با تنه، انشعاب سطح ۲ و ۳ و خوشهٔ کارت‌های برگ */
export function buildBranchingBroadleafTree(): BranchingTreeGeometries {
  if (_broadleafTreeCache) return _broadleafTreeCache;

  const woodParts: THREE.BufferGeometry[] = [
    makeBranchSegment(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06, 2.05, -0.04), 0.28, 0.16, 6),
  ];
  const foliageParts: THREE.BufferGeometry[] = [];
  const primarySpecs: ReadonlyArray<[number, number, number, number]> = [
    [0.1, 1.2, 3.25, 0.95],
    [2.15, 1.15, 3.15, 0.88],
    [4.25, 1.22, 3.35, 0.92],
  ];

  for (let i = 0; i < primarySpecs.length; i++) {
    const [ang, reach, topY, cardScale] = primarySpecs[i]!;
    const forkStart = new THREE.Vector3(0.04, 1.75 + (i % 2) * 0.22, -0.02);
    const limbEnd = new THREE.Vector3(Math.cos(ang) * reach, topY, Math.sin(ang) * reach);
    woodParts.push(makeBranchSegment(forkStart, limbEnd, 0.12, 0.065, 5));

    // شاخه‌های فرعی سطح ۳
    for (const sgn of [-1, 1]) {
      const subAng = ang + sgn * 0.62;
      const twigEnd = limbEnd.clone().add(new THREE.Vector3(Math.cos(subAng) * 0.72, 0.78, Math.sin(subAng) * 0.72));
      woodParts.push(makeBranchSegment(limbEnd, twigEnd, 0.06, 0.025, 4));
      foliageParts.push(makeLeafCard(twigEnd, 1.65 * cardScale, 1.55 * cardScale, new THREE.Euler(0.28 * sgn, subAng, 0.2, "YXZ")));
      foliageParts.push(makeLeafCard(twigEnd, 1.55 * cardScale, 1.45 * cardScale, new THREE.Euler(-0.35, subAng + 1.45, -0.18, "YXZ")));
    }
    foliageParts.push(makeLeafCard(limbEnd.clone().add(new THREE.Vector3(0, 0.35, 0)), 1.9 * cardScale, 1.7 * cardScale, new THREE.Euler(-0.55, ang, 0.15, "YXZ")));
  }
  foliageParts.push(makeLeafCard(new THREE.Vector3(0, 4.15, 0), 2.1, 1.9, new THREE.Euler(-0.45, 0.4, 0, "YXZ")));
  foliageParts.push(makeLeafCard(new THREE.Vector3(0, 4.15, 0), 2.1, 1.9, new THREE.Euler(0.35, 1.95, 0, "YXZ")));

  _broadleafTreeCache = {
    woodGeo: mergeGeometries(woodParts, false)!,
    foliageGeo: mergeGeometries(foliageParts, false)!,
    maxHeight: 4.95,
  };
  for (const g of woodParts) g.dispose();
  for (const g of foliageParts) g.dispose();
  return _broadleafTreeCache;
}

/** ساخت خوشهٔ چمن متشکل از ۳ صفحهٔ متقاطع منحنی برای انحنای نرم باد */
export function buildGrassTuftGeometry(): GrassTuftGeometryBundle {
  if (_grassTuftCache) return _grassTuftCache;

  const maxHeight = 0.72;
  const blades: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const plane = new THREE.PlaneGeometry(0.68, maxHeight, 1, 3);
    const pos = plane.getAttribute("position") as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + maxHeight * 0.5;
      const t = y / maxHeight;
      pos.setY(v, y);
      pos.setZ(v, t * t * 0.08 * (i % 2 === 0 ? 1 : -1));
    }
    plane.rotateY((i * Math.PI) / 3);
    blades.push(normalizePart(plane));
  }

  _grassTuftCache = {
    grassGeo: mergeGeometries(blades, false)!,
    maxHeight,
  };
  for (const g of blades) g.dispose();
  return _grassTuftCache;
}
