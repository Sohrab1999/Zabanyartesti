"use client";

/**
 * Boss — گوی زرهی مرکب «رئیس واژه» با شیدر GLSL سپر هولوگرافیک شش‌ضلعی (`V5-FPS-2.1`)،
 * تاج راکتور بالا/پایین، ۴ شانهٔ زرهی و دیافراگم اپتیکی جلو (`VIS-07` · `Phase 4 FPS v9`).
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { computePhantomX, stepBossShockwave } from "../boss";
import type { BurstApi, SceneBridge } from "../types";
import {
  BOSS_Y,
  BOSS_Z,
  animateBossGroup,
  createHexShieldMaterial,
  decayShieldRipple,
  writeBossShockwave,
} from "./boss-logic";

export { animateBossGroup } from "./boss-logic";

const SHARED_HYDRA_ORB_GEO = new THREE.OctahedronGeometry(0.24, 1);

export function Boss({
  bridge,
  burstApi,
}: {
  bridge: React.RefObject<SceneBridge>;
  burstApi?: React.RefObject<BurstApi | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const shieldDomeRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const hydraOrbsRef = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const clockRef = useRef(0);
  const prevShieldsRef = useRef(3);
  const v3 = useMemo(() => new THREE.Vector3(), []);
  const shieldMat = useMemo(() => createHexShieldMaterial(), []);

  useEffect(() => {
    return () => {
      shieldMat.dispose();
    };
  }, [shieldMat]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const b = bridge.current;
    if (!g || !b) return;
    if (!b.bossActive) {
      if (g.visible) g.visible = false;
      if (shockwaveRef.current?.visible) shockwaveRef.current.visible = false;
      clockRef.current = 0;
      prevShieldsRef.current = b.bossShields;
      return;
    }
    const dt = Math.min(delta, 0.05);
    const prevT = clockRef.current;
    const nextT = prevT + dt;
    clockRef.current = nextT;

    const shieldCracked = b.bossShields < prevShieldsRef.current;
    if (shieldCracked) {
      prevShieldsRef.current = b.bossShields;
    }
    const ripple = decayShieldRipple(b, dt, shieldCracked);

    const phantom = computePhantomX(nextT, b.bossKind);
    if (phantom.teleported && Math.abs(g.position.x - phantom.x) > 0.8) {
      burstApi?.current?.fire(v3.set(phantom.x, BOSS_Y, BOSS_Z), 0.75, 0xf43f5e);
    }

    const sw =
      b.bossKind !== "phantom"
        ? stepBossShockwave(prevT, nextT, b.bossActive, b.jumpY)
        : { radius: 0, hitPlayer: false };
    writeBossShockwave(b, sw.radius, sw.hitPlayer);

    animateBossGroup(
      g,
      coreMatRef.current,
      shieldDomeRef.current,
      shieldMat,
      ringARef.current,
      ringBRef.current,
      ringCRef.current,
      hydraOrbsRef.current,
      shockwaveRef.current,
      nextT,
      b.bossShields,
      b.bossKind,
      sw.radius,
      ripple,
      phantom.x,
    );
  });

  return (
    <>
      <group ref={groupRef} position={[0, BOSS_Y, BOSS_Z]} visible={false}>
        {/* هستهٔ راکتور مرکزی */}
        <mesh castShadow>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial ref={coreMatRef} color="#9333ea" emissive="#a855f7" emissiveIntensity={1.15} roughness={0.25} metalness={0.78} />
        </mesh>

        {/* تاج راکتور قطب بالا و پایین + ۴ شانهٔ زرهی برای سیلوئت مکانیکی مرکب (VIS-07) */}
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.2, 0.34, 0.16, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.88} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <cylinderGeometry args={[0.34, 0.2, 0.16, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.88} />
        </mesh>
        {[-0.48, 0.48].map((px, idx) => (
          <mesh key={idx} position={[px, 0, 0]}>
            <boxGeometry args={[0.16, 0.38, 0.42]} />
            <meshStandardMaterial color="#1e293b" roughness={0.34} metalness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.42]}>
          <torusGeometry args={[0.2, 0.042, 10, 24]} />
          <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.45} roughness={0.25} metalness={0.9} />
        </mesh>

        <mesh ref={shieldDomeRef} material={shieldMat}>
          <icosahedronGeometry args={[0.98, 2]} />
        </mesh>

        <mesh ref={ringARef}>
          <torusGeometry args={[0.68, 0.032, 8, 28]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh ref={ringBRef}>
          <torusGeometry args={[0.82, 0.028, 8, 28]} />
          <meshStandardMaterial color="#a855f7" emissive="#c084fc" emissiveIntensity={1.1} roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh ref={ringCRef}>
          <torusGeometry args={[0.96, 0.024, 8, 28]} />
          <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={1.1} roughness={0.2} metalness={0.8} />
        </mesh>

        <mesh ref={(el) => { hydraOrbsRef.current[0] = el; }} geometry={SHARED_HYDRA_ORB_GEO} visible={false}>
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.8} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh ref={(el) => { hydraOrbsRef.current[1] = el; }} geometry={SHARED_HYDRA_ORB_GEO} visible={false}>
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.8} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh ref={(el) => { hydraOrbsRef.current[2] = el; }} geometry={SHARED_HYDRA_ORB_GEO} visible={false}>
          <meshStandardMaterial color="#67e8f9" emissive="#0891b2" emissiveIntensity={1.8} metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      <mesh ref={shockwaveRef} position={[0, 0.08, BOSS_Z + 2.5]} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.88, 1.0, 40]} />
        <meshBasicMaterial color="#f43f5e" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
