"use client";

/**
 * sector-guiding-beacons.tsx — راهنمایی بصری سه‌بعدی بدون دیوارهای مصنوعی (`FPS v13 Phase 4`):
 * 1) پرتو نوری عمودی ملایم + حلقهٔ هولوگرافیک زون فعال (`Active Sector Beacon`) با جابه‌جایی بدون ری‌رندر در `useFrame`
 * 2) پایلون‌های راهنمای مرزی میان بخش‌ها/واگن‌ها (`Guiding Landmarks`)
 * 3) نوارهای شتاب افقی سه‌بعدی (`Speed Boost Strips`) روی پل‌ها و مسیرهای طولانی با `polygonOffset` و صفر `castShadow`.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { SceneBridge } from "../types";
import { getMapLayout } from "../layouts";
import { resolveActiveSector } from "../sector-navigation";
import { getMapSpeedStrips } from "../speed-boost-strips";
import { freezeStaticHierarchy } from "./world-static-logic";
import { ArenaHdrLanterns } from "./arena-hdr-lanterns";

const SHARED_BEAM_GEO = new THREE.CylinderGeometry(0.45, 1.35, 16, 16, 1, true);
const SHARED_RING_GEO = new THREE.RingGeometry(1.1, 1.48, 28);
const SHARED_CHEVRON_GEO = new THREE.ConeGeometry(0.32, 0.72, 3);

function buildSpeedStripTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#0b172a";
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 248);

  for (let row = 0; row < 4; row++) {
    const y = 44 + row * 56;
    ctx.beginPath();
    ctx.moveTo(24, y + 22);
    ctx.lineTo(64, y - 14);
    ctx.lineTo(104, y + 22);
    ctx.strokeStyle = row % 2 === 0 ? "#38bdf8" : "#f97316";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function SectorGuidingBeacons({
  spec,
  bridge,
}: {
  spec: MapSpec;
  bridge?: React.RefObject<SceneBridge>;
}) {
  const staticStripsRef = useRef<THREE.Group>(null);
  const beaconGroupRef = useRef<THREE.Group>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lastWaveRef = useRef(-1);

  const layout = useMemo(() => getMapLayout(spec.id), [spec.id]);
  const speedStrips = useMemo(() => getMapSpeedStrips(spec.id), [spec.id]);
  const stripTex = useMemo(() => buildSpeedStripTexture(), []);

  useEffect(() => {
    freezeStaticHierarchy(staticStripsRef.current);
  }, [spec.id, speedStrips]);

  useEffect(() => () => { stripTex?.dispose(); }, [stripTex]);

  const initialSector = resolveActiveSector(spec.id, 1);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const wave = bridge?.current?.wave ?? 1;
    if (wave !== lastWaveRef.current && beaconGroupRef.current) {
      lastWaveRef.current = wave;
      const active = resolveActiveSector(spec.id, wave);
      beaconGroupRef.current.position.set(active.centerX, 0, active.centerZ);
    }
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z = t * 0.65;
      const pulse = 1 + Math.sin(t * 2.8) * 0.08;
      beaconRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (beamMatRef.current) {
      beamMatRef.current.opacity = 0.11 + Math.sin(t * 2.2) * 0.035;
    }
    if (stripTex) {
      stripTex.offset.y = -(t * 1.4) % 1;
    }
  });

  return (
    <group>
      {/* پرتو نوری عمودی ملایم + حلقهٔ راهنمای زون فعال بدون دیوار مصنوعی */}
      <group ref={beaconGroupRef} position={[initialSector.centerX, 0, initialSector.centerZ]}>
        <mesh position={[0, 8.0, 0]} geometry={SHARED_BEAM_GEO}>
          <meshBasicMaterial
            ref={beamMatRef}
            color={spec.accentColor}
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={beaconRingRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={SHARED_RING_GEO}>
          <meshBasicMaterial
            color={spec.accentColor}
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* نوارهای شتاب افقی (Speed Boost Strips) + شاخص‌های زون‌بندی */}
      <group ref={staticStripsRef}>
        {speedStrips.map((strip) => {
          const rotY = Math.atan2(strip.dirX, -strip.dirZ);
          const yPos = (strip.y ?? 0) + 0.03;
          return (
            <group key={strip.id} position={[strip.x, yPos, strip.z]} rotation={[0, rotY, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[Math.min(strip.w, strip.d), Math.max(strip.w, strip.d)]} />
                <meshStandardMaterial
                  color="#ffffff"
                  map={stripTex ?? undefined}
                  emissive="#0ea5e9"
                  emissiveIntensity={0.45}
                  roughness={0.28}
                  metalness={0.62}
                  polygonOffset
                  polygonOffsetFactor={-2}
                  polygonOffsetUnits={-2}
                />
              </mesh>
              <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={SHARED_CHEVRON_GEO}>
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.72} depthWrite={false} />
              </mesh>
            </group>
          );
        })}

        {(layout.sectors ?? []).slice(1).map((sec) => (
          <mesh key={`landmark-${sec.id}`} position={[sec.centerX, 0.04, sec.centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.7, 0.92, 20]} />
            <meshBasicMaterial color={spec.accentColor} transparent opacity={0.24} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <ArenaHdrLanterns spec={spec} />
    </group>
  );
}
