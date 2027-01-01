"use client";

/**
 * مش‌های سه‌بعدی مرکب پهپاد شکارچی، پرتو لیزر تلگراف و ریزپهپاد اخلال‌گر (`VIS-07` · `Phase 4 FPS v9`)
 * دارای شاسی زرهی، روتورهای دوقلوی داکت‌دار، قاب لنز چشمی عمیق و توپخانهٔ پالس زیرین.
 */

import React, { useMemo } from "react";
import * as THREE from "three";
import { SHARED_CONTACT_SHADOW_GEO, getContactShadowMaterial } from "./shadow-lod-logic";

export function DroneMeshes({
  groupRef,
  ringRef,
  eyeMatRef,
  auraRef,
  laserRef,
  jammerGroupRef,
  jammerBodyRef,
  jammerRingRef,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  ringRef: React.RefObject<THREE.Mesh | null>;
  eyeMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
  auraRef: React.RefObject<THREE.Mesh | null>;
  laserRef: React.RefObject<THREE.Mesh | null>;
  jammerGroupRef: React.RefObject<THREE.Group | null>;
  jammerBodyRef: React.RefObject<THREE.Mesh | null>;
  jammerRingRef: React.RefObject<THREE.Mesh | null>;
}) {
  const contactShadowMat = useMemo(() => getContactShadowMaterial(), []);
  return (
    <>
      <group ref={groupRef} visible={false}>
        {/* بدنهٔ کروی/بیضی براق ربات شکارچی بنفش (`Reference v12`) + سایهٔ تماسی سبک */}
        <mesh scale={[1.05, 1.15, 0.98]}>
          <sphereGeometry args={[0.42, 20, 18]} />
          <meshStandardMaterial color="#7646bd" roughness={0.22} metalness={0.44} />
        </mesh>
        <mesh position={[0, -1.65, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 1.15, 1]} geometry={SHARED_CONTACT_SHADOW_GEO} material={contactShadowMat} />
        {/* صفحهٔ صورت تیره */}
        <mesh position={[0, 0.04, 0.14]} scale={[0.96, 0.84, 0.76]}>
          <sphereGeometry args={[0.34, 16, 14]} />
          <meshStandardMaterial color="#241445" roughness={0.26} metalness={0.54} />
        </mesh>
        {/* بالچه‌های گوشواره‌ای یاسی */}
        {[-0.42, 0.42].map((ex, i) => (
          <mesh key={i} position={[ex, 0.28, -0.02]} rotation={[0, 0, ex < 0 ? 0.56 : -0.56]}>
            <coneGeometry args={[0.11, 0.28, 6]} />
            <meshStandardMaterial color="#b497e6" roughness={0.28} metalness={0.56} />
          </mesh>
        ))}
        {/* حلقهٔ ژیروسکوپ نارنجی ایمنی */}
        <mesh ref={ringRef} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.56, 0.045, 10, 28]} />
          <meshStandardMaterial color="#f26f1d" roughness={0.3} metalness={0.58} emissive="#f26f1d" emissiveIntensity={0.35} />
        </mesh>
        {/* دو چشم عمودی فیروزه‌ای درخشان (چشم راست متصل به eyeMatRef برای تغییر رنگ حین شارژ) */}
        <mesh position={[-0.13, 0.06, 0.39]}>
          <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
          <meshStandardMaterial color="#5ef7ff" emissive="#2ef2ff" emissiveIntensity={1.4} roughness={0.14} />
        </mesh>
        <mesh position={[0.13, 0.06, 0.39]}>
          <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
          <meshStandardMaterial ref={eyeMatRef} color="#5ef7ff" emissive="#2ef2ff" emissiveIntensity={1.4} roughness={0.14} />
        </mesh>
        {/* پیشران‌های کناری بنفش-نارنجی */}
        {[-0.5, 0.5].map((rx, i) => (
          <group key={i} position={[rx, 0.06, -0.04]}>
            <mesh>
              <cylinderGeometry args={[0.17, 0.15, 0.12, 12]} />
              <meshStandardMaterial color="#552d96" roughness={0.34} metalness={0.56} />
            </mesh>
            <mesh position={[0, -0.07, 0]}>
              <cylinderGeometry args={[0.085, 0.11, 0.07, 10]} />
              <meshStandardMaterial color="#2ef2ff" emissive="#2ef2ff" emissiveIntensity={1.15} />
            </mesh>
          </group>
        ))}
        {/* توپخانهٔ پالس زیرین */}
        <mesh position={[0, -0.32, 0.2]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.055, 0.42, 10]} />
          <meshStandardMaterial color="#2a3240" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh ref={auraRef} visible={false}>
          <sphereGeometry args={[0.62, 14, 14]} />
          <meshBasicMaterial color="#2ef2ff" wireframe transparent opacity={0.44} />
        </mesh>
      </group>

      <mesh ref={laserRef} visible={false}>
        <cylinderGeometry args={[0.018, 0.018, 1, 8, 1, true]} />
        <meshBasicMaterial color="#2ef2ff" transparent opacity={0.62} depthWrite={false} />
      </mesh>

      <group ref={jammerGroupRef} visible={false}>
        <mesh ref={jammerBodyRef}>
          <octahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#3b0764" emissive="#d946ef" emissiveIntensity={1.45} metalness={0.85} roughness={0.22} />
        </mesh>
        {/* آنتن‌های دوقلوی اخلال‌گر رادار (ECM Prongs) */}
        <mesh position={[-0.22, 0.38, 0]} rotation-z={0.25}>
          <cylinderGeometry args={[0.018, 0.032, 0.36, 8]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.1} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.22, 0.38, 0]} rotation-z={-0.25}>
          <cylinderGeometry args={[0.018, 0.032, 0.36, 8]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.1} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh ref={jammerRingRef}>
          <torusGeometry args={[0.56, 0.032, 8, 24]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.85} />
        </mesh>
      </group>
    </>
  );
}
