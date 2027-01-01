/**
 * horizon-geometry.ts — تولید رویه‌ای هندسهٔ سه‌بعدی رشته‌کوه ۳۶۰ درجه (`buildMountainRingGeometry`)
 * با جابه‌جایی چنداکتاو خط‌الراس (`Ridged Multi-Octave Displacement`)، رنگ‌آمیزی ارتفاعی رئوس (`Vertex Colors`)
 * و هندسهٔ صخره‌های طبیعی نامتقارن (`buildNaturalBoulderGeometry`) برای حذف مخروط‌های ۶ ضلعی مقوایی (`VIS-06` · `Phase 3 FPS v9`).
 */

import * as THREE from "three";
import { MapSpec } from "../maps";
import { HorizonPalette } from "./world-static-logic";

export const MOUNTAIN_RING_INNER_RADIUS = 82.0;
export const MOUNTAIN_RING_OUTER_RADIUS = 135.0;
export const MOUNTAIN_RING_CENTER_Z = -20.0;

const _mountainGeoCache = new Map<string, THREE.BufferGeometry>();
let _boulderGeoCache: THREE.BufferGeometry | null = null;

/** هش شبه‌تصادفی پایدار در بازهٔ `[0, 1]` برای مختصات دو بعدی و بذر نقشه */
function hash2D(ix: number, iz: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** نویز پیوستهٔ دو بعدی با درون‌یابی Hermite برای ساخت خط‌الراس کوهستان */
function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

/**
 * نویز خط‌الراسی چنداکتاو (`Ridged Multifractal`) برای قله‌های تیز، یال‌های سنگی و دره‌های طبیعی.
 * خروجی در بازهٔ تقریبی `[0, 1.35]` قرار دارد.
 */
export function evaluateMountainRidgeHeight(
  angleRad: number,
  radialFrac: number,
  seed: number,
): number {
  const nx = Math.cos(angleRad) * 2.6;
  const nz = Math.sin(angleRad) * 2.6;

  const n1 = 1 - Math.abs(valueNoise2D(nx * 1.15, nz * 1.15, seed) * 2 - 1);
  const n2 = 1 - Math.abs(valueNoise2D(nx * 2.45, nz * 2.45, seed + 17) * 2 - 1);
  const n3 = 1 - Math.abs(valueNoise2D(nx * 5.1, nz * 5.1, seed + 43) * 2 - 1);

  const ridge = n1 * n1 * 0.62 + n2 * n2 * 0.27 + n3 * 0.11;
  // پروفیل عرضی کوهستان: دامنهٔ ملایم در لبهٔ داخلی، اوج قله در میانهٔ حلقه و فرود در افق بیرونی
  const envelope = Math.sin(Math.min(1, Math.max(0, radialFrac)) * Math.PI);
  // بلندترین قله‌ها در افق شمالی (`z < 0`، مقابل بازیکن) و قله‌های کوتاه‌تر در پشت سر بازیکن
  const northBias = 0.72 + 0.36 * Math.max(0, -Math.sin(angleRad));
  return ridge * Math.pow(envelope, 0.78) * northBias;
}

function seedFromMapId(id: string): number {
  let acc = 19;
  for (let i = 0; i < id.length; i++) acc = acc * 31 + id.charCodeAt(i);
  return acc % 997;
}

/**
 * ساخت هندسهٔ پیوستهٔ رشته‌کوه ۳۶۰ درجه با رنگ‌آمیزی ارتفاعی رئوس (`color` attribute):
 * - دامنهٔ سنگی تیره (`baseColor`)
 * - بدنهٔ صخره‌ای میانی (`peakColor`)
 * - خط‌الراس و قلهٔ برفی/آتشفشانی/معدنی (`capColor`)
 */
export function buildMountainRingGeometry(
  spec: MapSpec,
  palette: HorizonPalette,
): THREE.BufferGeometry {
  const cacheKey = `${spec.id}:${palette.peakColor}:${palette.capColor}`;
  const cached = _mountainGeoCache.get(cacheKey);
  if (cached) return cached;

  const radialSegs = 96;
  const ringSteps = 8;
  const innerRadius = MOUNTAIN_RING_INNER_RADIUS;
  const outerRadius = MOUNTAIN_RING_OUTER_RADIUS;
  const maxPeakHeight = spec.id === "snow" || spec.id === "citadel" ? 30.0 : 26.0;
  const seed = seedFromMapId(spec.id);

  const cols = radialSegs + 1;
  const rows = ringSteps + 1;
  const vertexCount = cols * rows;
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  const baseColor = new THREE.Color(spec.groundA).lerp(new THREE.Color(palette.rockColor), 0.55);
  const slopeColor = new THREE.Color(palette.peakColor);
  const summitColor = new THREE.Color(palette.capColor);
  const vertexColor = new THREE.Color();

  for (let r = 0; r < rows; r++) {
    const radialFrac = r / ringSteps;
    const baseRadius = innerRadius + (outerRadius - innerRadius) * radialFrac;

    for (let c = 0; c < cols; c++) {
      const segIdx = c % radialSegs;
      const angle = (segIdx / radialSegs) * Math.PI * 2;
      const idx = r * cols + c;

      // بی‌نظمی شعاعی برای حذف کامل تقارن دایره‌ای مصنوعی
      const radialJitter =
        (valueNoise2D(Math.cos(angle) * 3.2, Math.sin(angle) * 3.2, seed + 91) - 0.5) *
        3.6 *
        Math.sin(radialFrac * Math.PI);
      const radius = baseRadius + radialJitter;

      const hNorm = evaluateMountainRidgeHeight(angle, radialFrac, seed);
      const y =
        r === 0 || r === ringSteps
          ? -0.65
          : Math.max(-0.35, hNorm * maxPeakHeight - 0.35);

      positions[idx * 3] = Math.cos(angle) * radius;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = Math.sin(angle) * radius + MOUNTAIN_RING_CENTER_Z;

      const elevRatio = Math.max(0, Math.min(1, (y + 0.35) / (maxPeakHeight * 0.82)));
      if (elevRatio < 0.38) {
        vertexColor.copy(baseColor).lerp(slopeColor, elevRatio / 0.38);
      } else {
        const capBlend = Math.pow((elevRatio - 0.38) / 0.62, 1.35);
        vertexColor.copy(slopeColor).lerp(summitColor, capBlend);
      }
      // سایه‌روشن طبیعی دره‌ها و شکاف‌های سنگی
      const creviceShade = 0.82 + 0.24 * valueNoise2D(positions[idx * 3]! * 0.14, positions[idx * 3 + 2]! * 0.14, seed + 53);
      colors[idx * 3] = Math.min(1, vertexColor.r * creviceShade);
      colors[idx * 3 + 1] = Math.min(1, vertexColor.g * creviceShade);
      colors[idx * 3 + 2] = Math.min(1, vertexColor.b * creviceShade);
    }
  }

  for (let r = 0; r < ringSteps; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  _mountainGeoCache.set(cacheKey, geo);
  return geo;
}

/** ساخت هندسهٔ صخرهٔ چندوجهی نامتقارن با کف تخت برای نشستن طبیعی روی زمین */
export function buildNaturalBoulderGeometry(): THREE.BufferGeometry {
  if (_boulderGeoCache) return _boulderGeoCache;

  const base = new THREE.IcosahedronGeometry(1, 1);
  const pos = base.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const strata = 0.78 + 0.34 * hash2D(Math.round(vx * 10), Math.round(vz * 10), Math.round(vy * 10));
    const nx = vx * strata * 1.18;
    const nz = vz * strata * 1.08;
    // تخت کردن نیمهٔ پایینی صخره تا به طور طبیعی درون زمین بنشیند
    const ny = vy < 0 ? vy * 0.42 : vy * strata * 0.88;
    pos.setXYZ(i, nx, ny, nz);
  }

  base.computeVertexNormals();
  _boulderGeoCache = base;
  return base;
}
