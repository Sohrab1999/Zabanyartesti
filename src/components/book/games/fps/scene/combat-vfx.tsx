"use client";

/**
 * CombatVfx — رندر سه‌بعدی جلوه‌های ویژهٔ نبرد و المان‌های سناریوی تاکتیکی (`Phase 3 FPS v10`)
 * شامل: ۱) حلقهٔ موج ضربهٔ اصابت (`Impact Shockwave Ring`)، ۲) حلقهٔ هولوگرافیک تسخیر بیکن، ۳) پایلون راکتور/هستهٔ داده.
 */

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneBridge } from "../types";
import {
  createInitialShockwaveState,
  stepImpactShockwave,
  stepScenarioArenaVfx,
} from "./combat-vfx-logic";

export const COMBAT_VFX_GEOMETRIES = {
  shockwaveRing: new THREE.RingGeometry(0.18, 0.34, 24),
  beaconOuterRing: new THREE.RingGeometry(2.15, 2.4, 36),
  beaconInnerRing: new THREE.RingGeometry(1.45, 1.55, 32),
  beaconCylinder: new THREE.CylinderGeometry(2.35, 2.35, 2.2, 24, 1, true),
  corePedestal: new THREE.CylinderGeometry(0.62, 0.78, 0.42, 16),
  coreCrystal: new THREE.OctahedronGeometry(0.46, 0),
  coreGimbalRing: new THREE.TorusGeometry(0.68, 0.045, 10, 28),
} as const;

export function CombatVfx({ bridge }: { bridge: React.RefObject<SceneBridge> }) {
  const { camera } = useThree();
  const shockMeshRef = useRef<THREE.Mesh>(null);
  const shockMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shockStateRef = useRef(createInitialShockwaveState());

  const beaconGroupRef = useRef<THREE.Group>(null);
  const beaconRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const beaconBeamMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const coreGroupRef = useRef<THREE.Group>(null);
  const coreCrystalRef = useRef<THREE.Mesh>(null);
  const coreCrystalMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coreRingRef = useRef<THREE.Mesh>(null);

  const pedestalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.86, roughness: 0.24 }),
    [],
  );
  const clockRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    const b = bridge.current;
    if (!b) return;

    stepImpactShockwave(
      shockStateRef.current, b, shockMeshRef.current, shockMatRef.current, camera.quaternion, dt,
    );
    stepScenarioArenaVfx(
      b, dt, clockRef.current, beaconGroupRef.current, beaconRingMatRef.current,
      beaconBeamMatRef.current, coreGroupRef.current, coreCrystalRef.current,
      coreCrystalMatRef.current, coreRingRef.current,
    );
  });

  return (
    <group>
      {/* ۱. حلقهٔ موج ضربهٔ اصابت گلوله (Impact Shockwave Ring) */}
      <mesh ref={shockMeshRef} geometry={COMBAT_VFX_GEOMETRIES.shockwaveRing} visible={false}>
        <meshBasicMaterial
          ref={shockMatRef} color="#fde047" transparent opacity={0.85}
          side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false}
        />
      </mesh>

      {/* ۲. حلقهٔ هولوگرافیک سناریوی تسخیر بیکن (Beacon Capture Ring) */}
      <group ref={beaconGroupRef} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={COMBAT_VFX_GEOMETRIES.beaconOuterRing}>
          <meshBasicMaterial
            ref={beaconRingMatRef} color="#38bdf8" transparent opacity={0.65}
            side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} geometry={COMBAT_VFX_GEOMETRIES.beaconInnerRing}>
          <meshBasicMaterial
            color="#e0f2fe" transparent opacity={0.42}
            side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 1.1, 0]} geometry={COMBAT_VFX_GEOMETRIES.beaconCylinder}>
          <meshBasicMaterial
            ref={beaconBeamMatRef} color="#38bdf8" transparent opacity={0.14}
            side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false}
          />
        </mesh>
      </group>

      {/* ۳. ستون راکتور / هستهٔ داده در میدان (Reactor & Data Core Pylon) */}
      <group ref={coreGroupRef} position={[0, 0, 2.1]} visible={false}>
        <mesh position={[0, 0.21, 0]} geometry={COMBAT_VFX_GEOMETRIES.corePedestal} material={pedestalMat} castShadow receiveShadow />
        <mesh ref={coreCrystalRef} position={[0, 1.45, 0]} geometry={COMBAT_VFX_GEOMETRIES.coreCrystal} castShadow>
          <meshStandardMaterial ref={coreCrystalMatRef} color="#f97316" emissive="#f97316" emissiveIntensity={0.8} metalness={0.72} roughness={0.18} />
        </mesh>
        <mesh ref={coreRingRef} position={[0, 1.45, 0]} geometry={COMBAT_VFX_GEOMETRIES.coreGimbalRing} material={pedestalMat} />
      </group>
    </group>
  );
}
