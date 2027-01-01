"use client";

/**
 * World Static Structures — سازه‌های محیطی ایستا با خوشه‌بندی مکانی LOD/Frustum (`SectorClusteredBoxes`)
 * و دروازه‌های معماری (`world-gateways.tsx`) زیر سقف ۱۵۰ خط (`FPS v13 Phase 2`).
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MapSpec } from "../maps";
import { MapLayout } from "../layouts";
import { buildHazardStripeTexture, buildWallPbrTextures } from "./pbr-textures";
import {
  PERIMETER_WALLS,
  SHARED_UNIT_BOX_GEO,
  computePerimeterWalls,
  freezeStaticHierarchy,
  populateArenaStaticBoxInstances,
  resolveBoxInstanceColor,
  resolveHorizonPalette,
} from "./world-static-logic";
import { GroundedArchGateway, OrangeEnergyGate, SciFiPortalRing } from "./world-gateways";
import { SectorClusteredBoxes } from "./world-sector-clusters";

export {
  PERIMETER_WALLS,
  SHARED_UNIT_BOX_GEO,
  computePerimeterWalls,
  freezeStaticHierarchy,
  populateArenaStaticBoxInstances,
  resolveBoxInstanceColor,
  resolveHorizonPalette,
};

export function ArenaStaticStructures({
  spec, layout, decoRef, decoCount, snowRef, snowCount,
  showSnow, starsGeo, landRingRef, pickupGroupRef, pickupCoreMatRef, pickupRingMatRef,
}: {
  spec: MapSpec;
  layout: MapLayout;
  decoRef: React.RefObject<THREE.InstancedMesh | null>;
  decoCount: number;
  snowRef: React.RefObject<THREE.InstancedMesh | null>;
  snowCount: number;
  showSnow: boolean;
  starsGeo: THREE.BufferGeometry | null;
  landRingRef: React.RefObject<THREE.Mesh | null>;
  pickupGroupRef: React.RefObject<THREE.Group | null>;
  pickupCoreMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
  pickupRingMatRef: React.RefObject<THREE.MeshBasicMaterial | null>;
}) {
  const staticFrozenGroupRef = useRef<THREE.Group>(null);
  const wallPbr = useMemo(() => buildWallPbrTextures(spec), [spec]);
  const hazardTex = useMemo(() => buildHazardStripeTexture(), []);
  const isTrainMap = spec.id === "range";
  const isSciFiRingMap = spec.id === "orbital" || spec.id === "nexus" || spec.id === "cyber";
  const northGateZ = layout.bounds ? Math.max(-56.5, 7 + layout.bounds.minZ + 3.5) : -11.8;

  useEffect(() => {
    freezeStaticHierarchy(staticFrozenGroupRef.current);
  }, [layout, spec]);

  return (
    <>
      <SectorClusteredBoxes layout={layout} spec={spec} wallPbr={wallPbr} hazardTex={hazardTex} />

      <group ref={staticFrozenGroupRef}>
        {layout.jumpPads.map((pad, i) => (
          <group key={`jpad-${i}`} position={[pad.x, (pad.y ?? 0) + 0.06, pad.z]}>
            <mesh rotation-x={-Math.PI / 2}>
              <ringGeometry args={[0.38, 0.72, 24]} />
              <meshBasicMaterial color="#22d3ee" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.36, 0.45, 0.08, 18]} />
              <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={1.2} roughness={0.2} metalness={0.8} />
            </mesh>
          </group>
        ))}

        {isTrainMap && <OrangeEnergyGate z={northGateZ} spanWidth={16.4} height={4.9} />}
        {!isSciFiRingMap && !isTrainMap && (
          <GroundedArchGateway z={northGateZ} spanWidth={spec.id === "citadel" ? 18.6 : 15.2} height={5.6} wallPbr={wallPbr} spec={spec} />
        )}
        {(spec.id === "arch" || spec.id === "citadel") && (
          <GroundedArchGateway z={11.4} spanWidth={14.6} height={4.8} wallPbr={wallPbr} spec={spec} />
        )}
        {isSciFiRingMap && <SciFiPortalRing spec={spec} wallPbr={wallPbr} />}
      </group>

      <mesh ref={landRingRef} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.55, 0.78, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      <group ref={pickupGroupRef} visible={false}>
        <mesh>
          <octahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial ref={pickupCoreMatRef} color="#10b981" emissive="#059669" emissiveIntensity={1.4} roughness={0.2} metalness={0.75} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.54, 0.04, 8, 24]} />
          <meshBasicMaterial ref={pickupRingMatRef} color="#10b981" />
        </mesh>
      </group>

      <instancedMesh ref={decoRef} args={[undefined, undefined, decoCount]}>
        <cylinderGeometry args={[0.14, 0.22, 0.46, 8]} />
        <meshStandardMaterial color={spec.wallColor} emissive={spec.accentColor} emissiveIntensity={0.55} roughness={0.26} metalness={0.84} />
      </instancedMesh>

      {showSnow && (
        <instancedMesh ref={snowRef} args={[undefined, undefined, snowCount]}>
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
        </instancedMesh>
      )}

      {starsGeo && (
        <points geometry={starsGeo}>
          <pointsMaterial color={spec.accentColor} size={0.18} />
        </points>
      )}
    </>
  );
}
