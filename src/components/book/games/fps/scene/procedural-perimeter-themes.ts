/**
 * procedural-perimeter-themes.ts — تایپ‌ها و جدول تم بایومی دکورهای محیطی رویه‌ای
 * برای هر ۸ نقشه (`FPS v13 Phase 5` — `procedural-gen`).
 */

import type * as THREE from "three";
import type { MapId } from "../types";

export const PERIMETER_WORLD_EXTENT = 90;
export const PERIMETER_SAFE_MARGIN = 3.6;

export interface PerimeterPropInstance {
  x: number;
  z: number;
  rotY: number;
  scale: number;
  tintHex: string;
}

export interface BiomePerimeterTheme {
  treeCount: number;
  rockCount: number;
  tuftCount: number;
  poleCount: number;
  pipeCount: number;
  flowerCount: number;
  trunkColor: string;
  foliageLow: string;
  foliageTop: string;
  rockBase: string;
  tuftColor: string;
  poleColor: string;
  poleGlow: string;
  pipeColor: string;
  flowerColor: string;
}

export interface ProceduralPerimeterPlan {
  mapId: MapId;
  seed: number;
  theme: BiomePerimeterTheme;
  trees: PerimeterPropInstance[];
  rocks: PerimeterPropInstance[];
  tufts: PerimeterPropInstance[];
  poles: PerimeterPropInstance[];
  pipes: PerimeterPropInstance[];
  flowers: PerimeterPropInstance[];
}

export interface PerimeterInstancedRefs {
  treeTrunk: THREE.InstancedMesh | null;
  treeLow: THREE.InstancedMesh | null;
  treeTop: THREE.InstancedMesh | null;
  rock: THREE.InstancedMesh | null;
  tuft: THREE.InstancedMesh | null;
  poleMast: THREE.InstancedMesh | null;
  poleLamp: THREE.InstancedMesh | null;
  pipeBody: THREE.InstancedMesh | null;
  pipeCollar: THREE.InstancedMesh | null;
  flower: THREE.InstancedMesh | null;
}

export const BIOME_PERIMETER_THEMES: Record<MapId, BiomePerimeterTheme> = {
  range: {
    treeCount: 44, rockCount: 28, tuftCount: 42, poleCount: 16, pipeCount: 12, flowerCount: 48,
    trunkColor: "#6b4226", foliageLow: "#1d602e", foliageTop: "#2f8540", rockBase: "#64748b",
    tuftColor: "#3f8f29", poleColor: "#475569", poleGlow: "#fde047", pipeColor: "#334155", flowerColor: "#facc15",
  },
  arch: {
    treeCount: 30, rockCount: 34, tuftCount: 34, poleCount: 10, pipeCount: 8, flowerCount: 32,
    trunkColor: "#6e472b", foliageLow: "#3b6e35", foliageTop: "#528c44", rockBase: "#b08968",
    tuftColor: "#65833e", poleColor: "#78716c", poleGlow: "#fbbf24", pipeColor: "#57534e", flowerColor: "#fb923c",
  },
  snow: {
    treeCount: 38, rockCount: 32, tuftCount: 18, poleCount: 14, pipeCount: 16, flowerCount: 22,
    trunkColor: "#4a3728", foliageLow: "#1e4b52", foliageTop: "#cbd5e1", rockBase: "#64748b",
    tuftColor: "#94a3b8", poleColor: "#334155", poleGlow: "#38bdf8", pipeColor: "#475569", flowerColor: "#7dd3fc",
  },
  dust: {
    treeCount: 12, rockCount: 42, tuftCount: 32, poleCount: 14, pipeCount: 14, flowerCount: 20,
    trunkColor: "#7c4d2b", foliageLow: "#6b7c32", foliageTop: "#8a9942", rockBase: "#c29563",
    tuftColor: "#a18244", poleColor: "#57534e", poleGlow: "#f59e0b", pipeColor: "#6b5a4b", flowerColor: "#fcd34d",
  },
  cyber: {
    treeCount: 0, rockCount: 22, tuftCount: 0, poleCount: 36, pipeCount: 28, flowerCount: 26,
    trunkColor: "#1e293b", foliageLow: "#0f766e", foliageTop: "#22d3ee", rockBase: "#1e293b",
    tuftColor: "#0e7490", poleColor: "#0f172a", poleGlow: "#e879f9", pipeColor: "#1e293b", flowerColor: "#22d3ee",
  },
  orbital: {
    treeCount: 0, rockCount: 30, tuftCount: 0, poleCount: 28, pipeCount: 32, flowerCount: 20,
    trunkColor: "#1e293b", foliageLow: "#334155", foliageTop: "#60a5fa", rockBase: "#475569",
    tuftColor: "#334155", poleColor: "#334155", poleGlow: "#60a5fa", pipeColor: "#64748b", flowerColor: "#38bdf8",
  },
  citadel: {
    treeCount: 34, rockCount: 36, tuftCount: 30, poleCount: 18, pipeCount: 12, flowerCount: 28,
    trunkColor: "#5c3b24", foliageLow: "#265934", foliageTop: "#3c7c48", rockBase: "#71717a",
    tuftColor: "#4d7c0f", poleColor: "#3f3f46", poleGlow: "#f59e0b", pipeColor: "#52525b", flowerColor: "#fbbf24",
  },
  nexus: {
    treeCount: 0, rockCount: 28, tuftCount: 0, poleCount: 34, pipeCount: 30, flowerCount: 28,
    trunkColor: "#1e1b4b", foliageLow: "#4338ca", foliageTop: "#818cf8", rockBase: "#312e81",
    tuftColor: "#3730a3", poleColor: "#1e293b", poleGlow: "#a855f7", pipeColor: "#334155", flowerColor: "#c084fc",
  },
};
