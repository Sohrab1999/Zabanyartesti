/**
 * world-static-logic.ts — منطق خالص پر کردن `InstancedMesh` سازه‌های ایستا، تمایز رنگی سکوهای `tint === "accent"`
 * (`SYS-MAP-04`)، پالت افق اختصاصی ۸ نقشه (`SYS-MAP-05`) و دیوارهای محیطی پویا (`Phase 4 FPS v8`).
 */

import * as THREE from "three";
import { MapSpec } from "../maps";
import { MapBox, MapBounds, MapLayout, isBoxWalkable } from "../layouts";

export interface PerimeterWallSpec {
  pos: [number, number, number];
  size: [number, number, number];
}

export const PERIMETER_WALLS: ReadonlyArray<PerimeterWallSpec> = [
  { pos: [0, 0.55, -5.8], size: [19, 1.1, 0.45] },
  { pos: [0, 0.55, 10.5], size: [19, 1.1, 0.45] },
  { pos: [-9.5, 0.55, 2.35], size: [0.45, 1.1, 16.5] },
  { pos: [9.5, 0.55, 2.35], size: [0.45, 1.1, 16.5] },
];

/** محاسبهٔ ۴ دیوار محیطی پویا بر اساس مرزهای نقشه (`bounds`) تا ابعاد ۳۲×۲۸ متر */
export function computePerimeterWalls(bounds?: MapBounds): ReadonlyArray<PerimeterWallSpec> {
  if (!bounds) return PERIMETER_WALLS;
  const minX = Math.min(-9.5, bounds.minX - 1.5);
  const maxX = Math.max(9.5, bounds.maxX + 1.5);
  const minZ = Math.min(-5.8, 7.0 + bounds.minZ - 2.2);
  const maxZ = Math.max(10.5, 7.0 + bounds.maxZ + 1.7);
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;
  const midX = (minX + maxX) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;
  return [
    { pos: [midX, 0.75, minZ], size: [spanX + 0.45, 1.5, 0.45] },
    { pos: [midX, 0.75, maxZ], size: [spanX + 0.45, 1.5, 0.45] },
    { pos: [minX, 0.75, midZ], size: [0.45, 1.5, spanZ + 0.45] },
    { pos: [maxX, 0.75, midZ], size: [0.45, 1.5, spanZ + 0.45] },
  ];
}

export const SHARED_UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);

const _instDummy = new THREE.Object3D();
const _instColor = new THREE.Color();
const _accentColor = new THREE.Color();

/** محاسبهٔ رنگ متمایز سازه بر اساس `bx.tint === "accent"` برای خوانایی بصری پله‌ها و سکوهای صعود (`SYS-MAP-04`) */
export function resolveBoxInstanceColor(
  bx: Pick<MapBox, "kind" | "tint" | "walkable">,
  spec: Pick<MapSpec, "wallColor" | "accentColor">,
  out: THREE.Color = new THREE.Color(),
): THREE.Color {
  if (bx.kind === "crate") return out.set("#b45309");
  out.set(spec.wallColor);
  if (bx.tint === "accent") {
    _accentColor.set(spec.accentColor);
    out.lerp(_accentColor, isBoxWalkable(bx as MapBox) ? 0.42 : 0.26);
  }
  return out;
}

export interface HorizonPalette {
  peakColor: string;
  capColor: string;
  rockColor: string;
  showTufts: boolean;
  showCelestialOrb: boolean;
  celestialColor: string;
  celestialRadius: number;
}

/** پالت افق و کوهستان اختصاصی برای هر ۸ نقشه از جمله `citadel` و `nexus` (`SYS-MAP-05`) */
export function resolveHorizonPalette(spec: MapSpec): HorizonPalette {
  switch (spec.id) {
    case "snow":
      return { peakColor: "#94a3b8", capColor: "#f8fafc", rockColor: "#cbd5e1", showTufts: false, showCelestialOrb: false, celestialColor: spec.sunColor, celestialRadius: 2.6 };
    case "dust":
      return { peakColor: "#92400e", capColor: "#fde68a", rockColor: "#b45309", showTufts: false, showCelestialOrb: true, celestialColor: spec.sunColor, celestialRadius: 3.0 };
    case "cyber":
      return { peakColor: "#1e1b4b", capColor: spec.accentColor, rockColor: "#312e81", showTufts: false, showCelestialOrb: false, celestialColor: spec.accentColor, celestialRadius: 2.8 };
    case "orbital":
      return { peakColor: "#0f172a", capColor: "#38bdf8", rockColor: "#1e293b", showTufts: false, showCelestialOrb: true, celestialColor: "#38bdf8", celestialRadius: 4.2 };
    case "citadel":
      return { peakColor: "#3b1d14", capColor: "#f59e0b", rockColor: "#57534e", showTufts: false, showCelestialOrb: true, celestialColor: "#f59e0b", celestialRadius: 3.4 };
    case "nexus":
      return { peakColor: "#064e3b", capColor: "#10b981", rockColor: "#065f46", showTufts: false, showCelestialOrb: true, celestialColor: "#10b981", celestialRadius: 3.6 };
    case "arch":
      return { peakColor: "#44403c", capColor: "#fde68a", rockColor: "#57534e", showTufts: true, showCelestialOrb: true, celestialColor: spec.sunColor, celestialRadius: 2.6 };
    case "range":
    default:
      return { peakColor: "#58b346", capColor: "#98dc66", rockColor: "#8b98a6", showTufts: true, showCelestialOrb: true, celestialColor: spec.sunColor, celestialRadius: 2.8 };
  }
}

/** انجماد بازگشتی ماتریس تبدیل یک شیء سه‌بعدی و فرزندان ایستای آن (`V6-OPT-2.2`) */
export function freezeStaticHierarchy(root: THREE.Object3D | null): number {
  if (!root) return 0;
  let count = 0;
  root.traverse((obj) => {
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
    count++;
  });
  return count;
}

/** پر کردن ۲ `InstancedMesh` برای دیوارهای محیطی پویا + سازه‌های `layout.boxes` و نوارهای نئونی سقف */
export function populateArenaStaticBoxInstances(
  bodyMesh: THREE.InstancedMesh | null,
  rimMesh: THREE.InstancedMesh | null,
  layout: Pick<MapLayout, "boxes" | "bounds">,
  spec: Pick<MapSpec, "wallColor" | "accentColor">,
): { bodyCount: number; rimCount: number } {
  const walls = computePerimeterWalls(layout.bounds);
  const totalBodies = walls.length + layout.boxes.length;
  let rimCount = 0;

  if (bodyMesh) {
    _instColor.set(spec.wallColor);
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i]!;
      _instDummy.position.set(w.pos[0], w.pos[1], w.pos[2]);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(w.size[0], w.size[1], w.size[2]);
      _instDummy.updateMatrix();
      bodyMesh.setMatrixAt(i, _instDummy.matrix);
      bodyMesh.setColorAt(i, _instColor);
    }

    for (let i = 0; i < layout.boxes.length; i++) {
      const bx = layout.boxes[i]!;
      const idx = walls.length + i;
      const bottomY = bx.bottomY ?? 0;
      const boxH = Math.max(0.22, bx.h - bottomY);
      _instDummy.position.set(bx.x, bottomY + boxH * 0.5, bx.z);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(bx.w, boxH, bx.d);
      _instDummy.updateMatrix();
      bodyMesh.setMatrixAt(idx, _instDummy.matrix);
      resolveBoxInstanceColor(bx, spec, _instColor);
      bodyMesh.setColorAt(idx, _instColor);
    }

    bodyMesh.count = totalBodies;
    bodyMesh.instanceMatrix.needsUpdate = true;
    if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
    bodyMesh.updateMatrix();
    bodyMesh.matrixAutoUpdate = false;
  }

  if (rimMesh) {
    for (let i = 0; i < layout.boxes.length; i++) {
      const bx = layout.boxes[i]!;
      if (!isBoxWalkable(bx)) continue;
      _instDummy.position.set(bx.x, bx.h + 0.015, bx.z);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(bx.w * 0.94, 0.03, bx.d * 0.94);
      _instDummy.updateMatrix();
      rimMesh.setMatrixAt(rimCount, _instDummy.matrix);
      rimCount++;
    }
    rimMesh.count = rimCount;
    rimMesh.visible = rimCount > 0;
    rimMesh.instanceMatrix.needsUpdate = true;
    rimMesh.updateMatrix();
    rimMesh.matrixAutoUpdate = false;
  } else {
    for (let i = 0; i < layout.boxes.length; i++) {
      if (isBoxWalkable(layout.boxes[i]!)) rimCount++;
    }
  }

  return { bodyCount: totalBodies, rimCount };
}
