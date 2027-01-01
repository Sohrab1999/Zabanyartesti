"use client";

/**
 * biome-atmosphere-fx.tsx — اتمسفر اختصاصی تمام بایوم‌های غیر از `range` (`FPS v15 Phase 3`).
 * استفادهٔ مجدد از `SoftParticles` + نوارهای نئون HDR انتخابی (`toneMapped: false`) با حداکثر `+2` Draw Call.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";
import type { MapId, SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import { SoftParticles } from "./soft-particles";

export interface NeonStripSpec {
  color: string;
  emissiveIntensity: number;
  positions: ReadonlyArray<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry?: number }>;
}

export interface BiomeAtmospherePreset {
  kind: "none" | "snow" | "dust" | "sci-fi" | "courtyard";
  mistColor: string;
  maxCount: number;
  baseRadius: number;
  riseHeight: number;
  floorY: number;
  softness: number;
  origin: [number, number, number];
  driftSpeed: number;
  neonStrips: NeonStripSpec | null;
}

const SCI_FI_STRIP_LAYOUT: NeonStripSpec["positions"] = [
  { x: -16, y: 2.2, z: -24, sx: 0.14, sy: 3.4, sz: 0.14 },
  { x: 16, y: 2.2, z: -24, sx: 0.14, sy: 3.4, sz: 0.14 },
  { x: -16, y: 2.2, z: -4, sx: 0.14, sy: 3.4, sz: 0.14 },
  { x: 16, y: 2.2, z: -4, sx: 0.14, sy: 3.4, sz: 0.14 },
  { x: 0, y: 4.8, z: -26, sx: 14.0, sy: 0.12, sz: 0.14 },
  { x: -14, y: 0.12, z: -14, sx: 0.16, sy: 0.08, sz: 18.0 },
  { x: 14, y: 0.12, z: -14, sx: 0.16, sy: 0.08, sz: 18.0 },
];

/** انتخاب خالص پروفایل اتمسفری هر بایوم با کاهش تراکم در `Tier 1–2` و غیرفعال‌سازی در `low / SW GL / Tier 3` */
export function resolveBiomeAtmospherePreset(
  mapId: MapId,
  quality: Quality,
  isSoftwareGl: boolean,
  tier = 0,
): BiomeAtmospherePreset {
  const disabled: BiomeAtmospherePreset = {
    kind: "none", mistColor: "#ffffff", maxCount: 0, baseRadius: 1,
    riseHeight: 1, floorY: 0, softness: 1, origin: [0, 0, 0], driftSpeed: 0, neonStrips: null,
  };
  if (quality !== "high" || isSoftwareGl || tier >= 3 || mapId === "range") return disabled;

  const scale = tier >= 2 ? 0.45 : tier === 1 ? 0.72 : 1.0;
  const count = (base: number) => Math.max(8, Math.round(base * scale));

  if (mapId === "snow") {
    return {
      kind: "snow", mistColor: "#dbeafe", maxCount: count(28), baseRadius: 14,
      riseHeight: 3.2, floorY: 0.08, softness: 2.4, origin: [0, 0, -14], driftSpeed: 0.28, neonStrips: null,
    };
  }
  if (mapId === "dust") {
    return {
      kind: "dust", mistColor: "#efd5a6", maxCount: count(14), baseRadius: 11,
      riseHeight: 3.2, floorY: 0.12, softness: 2.6, origin: [0, 0, -24], driftSpeed: 0.18, neonStrips: null,
    };
  }
  if (mapId === "cyber" || mapId === "nexus" || mapId === "orbital") {
    const color = mapId === "cyber" ? "#22d3ee" : mapId === "nexus" ? "#34d399" : "#38bdf8";
    const mistColor = mapId === "cyber" ? "#a5b4fc" : mapId === "nexus" ? "#99f6e4" : "#bae6fd";
    const intensity = mapId === "cyber" ? 1.85 : mapId === "nexus" ? 1.68 : 1.58;
    return {
      kind: "sci-fi", mistColor, maxCount: count(20), baseRadius: 10.5,
      riseHeight: 2.9, floorY: 0.06, softness: 2.1, origin: [0, 0, -15], driftSpeed: 0.18,
      neonStrips: tier >= 2 ? null : { color, emissiveIntensity: intensity, positions: SCI_FI_STRIP_LAYOUT },
    };
  }
  // arch و citadel — غبار گرم باستانی/قلعه‌ای
  return {
    kind: "courtyard",
    mistColor: mapId === "citadel" ? "#fdba74" : "#e7c9a1",
    maxCount: count(18),
    baseRadius: 13.5,
    riseHeight: 3.0,
    floorY: 0.1,
    softness: 2.5,
    origin: [0, 0, -14],
    driftSpeed: 0.14,
    neonStrips: null,
  };
}

const _dummy = new THREE.Object3D();

export function BiomeAtmosphereFx({
  spec,
  quality,
  bridge,
}: {
  spec: MapSpec;
  quality: Quality;
  bridge?: RefObject<SceneBridge>;
}) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const preset = useMemo(
    () => resolveBiomeAtmospherePreset(spec.id, quality, isSoftwareGl, 0),
    [spec.id, quality, isSoftwareGl],
  );

  const rootRef = useRef<THREE.Group>(null);
  const particlePivotRef = useRef<THREE.Group>(null);
  const neonRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  const stripGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const stripMat = useMemo(() => {
    if (!preset.neonStrips) return null;
    return new THREE.MeshStandardMaterial({
      color: preset.neonStrips.color,
      emissive: preset.neonStrips.color,
      emissiveIntensity: preset.neonStrips.emissiveIntensity,
      roughness: 0.25,
      metalness: 0.1,
      toneMapped: false,
    });
  }, [preset.neonStrips]);

  useEffect(() => () => {
    stripGeo.dispose();
    stripMat?.dispose();
  }, [stripGeo, stripMat]);

  useEffect(() => {
    const mesh = neonRef.current;
    const strips = preset.neonStrips;
    if (!mesh || !strips) return;
    strips.positions.forEach((p, i) => {
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(0, p.ry ?? 0, 0);
      _dummy.scale.set(p.sx, p.sy, p.sz);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [preset.neonStrips]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root || preset.kind === "none") return;
    const tier = bridge?.current?.perfBudgetTier ?? 0;
    if (tier >= 3) {
      root.visible = false;
      return;
    }
    root.visible = true;
    timeRef.current += Math.min(delta, 0.05);
    const pivot = particlePivotRef.current;
    if (pivot) {
      pivot.position.x = preset.origin[0] + Math.sin(timeRef.current * preset.driftSpeed) * 2.2;
      pivot.position.z = preset.origin[2] + Math.cos(timeRef.current * preset.driftSpeed * 0.7) * 1.1;
    }
  });

  if (preset.kind === "none") return null;

  return (
    <group ref={rootRef} name={`biome-fx-${preset.kind}`}>
      <group ref={particlePivotRef} position={preset.origin}>
        <SoftParticles
          mistColor={preset.mistColor}
          maxCount={preset.maxCount}
          baseRadius={preset.baseRadius}
          riseHeight={preset.riseHeight}
          floorY={preset.floorY}
          softness={preset.softness}
          softDepthAllowed={false}
          bridge={bridge}
        />
      </group>
      {preset.neonStrips && stripMat && (
        <instancedMesh
          ref={neonRef}
          args={[stripGeo, stripMat, preset.neonStrips.positions.length]}
          frustumCulled={false}
        />
      )}
    </group>
  );
}
