"use client";

/**
 * world-gateways.tsx — دروازه‌ها و تاج‌های معماری ایستای میدان‌ها (استخراج‌شده از `world-static-props.tsx`
 * برای رعایت سقف ۲۰۰ خط و تفکیک سازه‌های معماری از خوشه‌های `InstancedMesh` — `FPS v13 Phase 2`).
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { buildWallPbrTextures } from "./pbr-textures";

/** دروازهٔ انرژی نارنجی-فیروزه‌ای انتهای سقف قطار آلپ (`Reference v12`) */
export function OrangeEnergyGate({ z, spanWidth, height }: { z: number; spanWidth: number; height: number }) {
  const halfSpan = spanWidth * 0.5 - 0.35;
  const barYs = [1.0, 1.9, 2.8, 3.7];
  const barXs = [-halfSpan * 0.65, -halfSpan * 0.22, halfSpan * 0.22, halfSpan * 0.65];
  return (
    <group position={[0, 0, z]}>
      {[-halfSpan, halfSpan].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.44, 0.92]} />
            <meshStandardMaterial color="#1d324d" roughness={0.42} metalness={0.62} />
          </mesh>
          <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, height, 0.46]} />
            <meshStandardMaterial color="#f26f1d" roughness={0.34} metalness={0.38} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, height + 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[spanWidth + 0.2, 0.46, 0.5]} />
        <meshStandardMaterial color="#f26f1d" roughness={0.34} metalness={0.38} />
      </mesh>
      <mesh position={[0, height * 0.5, 0]}>
        <planeGeometry args={[spanWidth - 1.15, height - 0.3]} />
        <meshBasicMaterial color="#2ef2ff" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {barYs.map((by, i) => (
        <mesh key={`gy-${i}`} position={[0, by, 0]}>
          <boxGeometry args={[spanWidth - 1.1, 0.055, 0.055]} />
          <meshBasicMaterial color="#5ef7ff" transparent opacity={0.82} />
        </mesh>
      ))}
      {barXs.map((bx, i) => (
        <mesh key={`gx-${i}`} position={[bx, height * 0.5, 0]}>
          <boxGeometry args={[0.055, height - 0.35, 0.055]} />
          <meshBasicMaterial color="#5ef7ff" transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/** دروازهٔ معماری ستون‌دار متصل به زمین (فونداسیون، ستون باربر، سرستون و تاج نوری) */
export function GroundedArchGateway({
  z, spanWidth, height, wallPbr, spec,
}: {
  z: number; spanWidth: number; height: number; wallPbr: ReturnType<typeof buildWallPbrTextures>; spec: MapSpec;
}) {
  const halfSpan = spanWidth * 0.5 - 0.65;
  const colH = height - 0.65;
  return (
    <group position={[0, 0, z]}>
      {[-halfSpan, halfSpan].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.64, 1.55]} />
            <meshStandardMaterial color={spec.wallColor} map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.05} roughness={0.82} metalness={0.22} />
          </mesh>
          <mesh position={[0, colH * 0.5 + 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.02, colH, 1.02]} />
            <meshStandardMaterial color={spec.wallColor} map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.05} roughness={0.76} metalness={0.28} />
          </mesh>
          <mesh position={[0, height - 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.42, 0.34, 1.42]} />
            <meshStandardMaterial color={spec.wallColor} roughness={0.55} metalness={0.48} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, height + 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[spanWidth + 0.8, 0.66, 1.28]} />
        <meshStandardMaterial color={spec.wallColor} map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.05} roughness={0.72} metalness={0.34} />
      </mesh>
      <mesh position={[0, height - 0.03, 0]}>
        <boxGeometry args={[spanWidth - 1.6, 0.07, 0.28]} />
        <meshStandardMaterial color={spec.accentColor} emissive={spec.accentColor} emissiveIntensity={0.95} roughness={0.22} metalness={0.85} />
      </mesh>
    </group>
  );
}

/** حلقهٔ پورتال علمی-تخیلی ویژهٔ نقشه‌های `orbital`، `nexus` و `cyber` */
export function SciFiPortalRing({
  spec, wallPbr,
}: {
  spec: MapSpec; wallPbr: ReturnType<typeof buildWallPbrTextures>;
}) {
  return (
    <group position={[0, 0, -4.2]}>
      {[-9.8, 9.8].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.95, 1.25, 0.7, 12]} />
            <meshStandardMaterial color={spec.wallColor} roughness={0.42} metalness={0.78} />
          </mesh>
          <mesh position={[0, 3.25, 0]} rotation={[0, 0, px < 0 ? -0.12 : 0.12]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 6.2, 0.92]} />
            <meshStandardMaterial color={spec.wallColor} map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.04} roughness={0.38} metalness={0.76} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 6.2, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[10.4, 0.16, 12, 48]} />
        <meshStandardMaterial color={spec.accentColor} emissive={spec.accentColor} emissiveIntensity={0.85} metalness={0.9} roughness={0.18} />
      </mesh>
    </group>
  );
}
