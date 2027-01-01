"use client";

/**
 * World — هماهنگ‌کنندهٔ محیط سه‌بعدی میدان (`ArenaProps`) با بافت PBR جعبه‌های نظامی،
 * بشکه‌های کرایو درپوش‌دار و پایه‌های صنعتی پروژکتورهای هولوگرافیک (`VIS-07` · `Phase 4 FPS v9`).
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneBridge } from "../types";
import { MapSpec } from "../maps";
import { DECO_LOW, type Quality } from "../constants";
import { getMapLayout } from "../layouts";
import { buildCratePbrTextures } from "./pbr-textures";
import {
  DECO_ITEMS,
  animateDecoAndSnowInstances,
  buildSnowData,
  buildStarsGeometry,
  stepArenaPickup,
  updateV5WorldInteractables,
} from "./world-frame";
import { ArenaStaticStructures } from "./world-static-props";
import { AlpineTrainDecor } from "./train-arena-decor";
import { SectorGuidingBeacons } from "./sector-guiding-beacons";
import { SHARED_CONTACT_SHADOW_GEO, getContactShadowMaterial } from "./shadow-lod-logic";

export { StudioEnvironment, DynamicAtmosphere, Ground, SkyDome, resolveMapSpec } from "./world-env";
export { HorizonScenery } from "./world-horizon";
export { HitBurst, stepBurstInstances, type BurstParticle } from "./world-burst";
export { AdaptiveFpsGovernor } from "./adaptive-fps-governor";

export function ArenaProps({
  spec, quality, bridge, registry,
}: {
  spec: MapSpec;
  quality: Quality;
  bridge?: React.RefObject<SceneBridge>;
  registry?: React.RefObject<THREE.Mesh[]>;
}) {
  const decoCount = quality === "low" ? DECO_LOW : DECO_ITEMS.length;
  const layout = useMemo(() => getMapLayout(spec.id), [spec.id]);
  const cratePbr = useMemo(() => buildCratePbrTextures(), []);
  const contactShadowMat = useMemo(() => getContactShadowMaterial(), []);
  const decoRef = useRef<THREE.InstancedMesh>(null);
  const snowRef = useRef<THREE.InstancedMesh>(null);
  const pickupGroupRef = useRef<THREE.Group>(null);
  const pickupCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pickupRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const landRingRef = useRef<THREE.Mesh>(null);
  const crateMeshRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const cryoGroupRefs = useRef<Record<string, THREE.Group | null>>({});
  const cryoHitRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const holoSwitchRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const holoWallRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const tpRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const list = registry?.current;
    if (!list) return;
    const registered: THREE.Mesh[] = [];
    const registerMesh = (m: THREE.Mesh | null | undefined, id: string, hitRadius: number) => {
      if (m) {
        m.userData.id = id;
        m.userData.hitRadius = hitRadius;
        list.push(m);
        registered.push(m);
      }
    };
    for (const dc of layout.destructibleCrates ?? []) {
      registerMesh(crateMeshRefs.current[dc.id], `crate:${dc.id}`, Math.hypot(dc.w, dc.h, dc.d) * 0.5);
    }
    for (const cb of layout.cryoBarrels ?? []) registerMesh(cryoHitRefs.current[cb.id], `cryo:${cb.id}`, 0.68);
    for (const hc of layout.holoCovers ?? []) registerMesh(holoSwitchRefs.current[hc.id], `holo:${hc.id}`, 0.36);
    return () => {
      for (const m of registered) {
        const idx = list.indexOf(m);
        if (idx >= 0) list.splice(idx, 1);
      }
    };
  }, [layout, registry]);

  const snowCount = quality === "low" ? 28 : 55;
  const snowData = useMemo(() => buildSnowData(spec.hasSnow, snowCount), [spec.hasSnow, snowCount]);
  const starsGeo = useMemo(() => buildStarsGeometry(spec.hasStars, quality === "low" ? 60 : 120), [spec.hasStars, quality]);

  useEffect(() => () => { starsGeo?.dispose(); }, [starsGeo]);

  const clockRef = useRef(0);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    const t = clockRef.current;
    const b = bridge?.current;
    const effDecoCount = Math.max(4, Math.round(decoCount * (b?.perfDecorDensity ?? 1)));
    if (decoRef.current && decoRef.current.count !== effDecoCount) decoRef.current.count = effDecoCount;
    animateDecoAndSnowInstances(decoRef.current, effDecoCount, snowRef.current, snowData, spec.hasSnow, t, dt, dummy);
    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    if (b) {
      updateV5WorldInteractables(
        b, layout, nowMs, t,
        crateMeshRefs.current, cryoGroupRefs.current,
        holoWallRefs.current, tpRingRefs.current, landRingRef.current,
      );
    }
    stepArenaPickup(b, pickupGroupRef.current, pickupCoreMatRef.current, pickupRingMatRef.current, nowMs, t);
  });

  return (
    <group>
      <ArenaStaticStructures
        spec={spec} layout={layout} decoRef={decoRef} decoCount={decoCount}
        snowRef={snowRef} snowCount={snowData?.length ?? 0} showSnow={Boolean(spec.hasSnow && snowData)}
        starsGeo={starsGeo} landRingRef={landRingRef} pickupGroupRef={pickupGroupRef}
        pickupCoreMatRef={pickupCoreMatRef} pickupRingMatRef={pickupRingMatRef}
      />
      <AlpineTrainDecor spec={spec} quality={quality} bridge={bridge} />
      <SectorGuidingBeacons spec={spec} bridge={bridge} />

      {/* جعبه‌های تدارکات تاکتیکی با سایهٔ تماسی سبک (Contact Blob Shadow — FPS v13 Phase 2) */}
      {(layout.destructibleCrates ?? []).map((dc) => (
        <group key={dc.id}>
          <mesh ref={(el) => { crateMeshRefs.current[dc.id] = el; }} position={[dc.x, dc.h * 0.5, dc.z]} receiveShadow>
            <boxGeometry args={[dc.w, dc.h, dc.d]} />
            <meshStandardMaterial
              color="#ffffff" map={cratePbr.map} bumpMap={cratePbr.bumpMap} bumpScale={cratePbr.bumpScale}
              emissive="#f59e0b" emissiveIntensity={0.04} roughness={cratePbr.roughness} metalness={cratePbr.metalness}
            />
          </mesh>
          <mesh position={[dc.x, 0.025, dc.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[dc.w * 1.05, dc.d * 1.05, 1]} geometry={SHARED_CONTACT_SHADOW_GEO} material={contactShadowMat} />
        </group>
      ))}

      {/* بشکه‌های کرایو صنعتی دارای درپوش فولادی بالا/پایین و شیر فشار */}
      {(layout.cryoBarrels ?? []).map((cb) => (
        <group key={cb.id} ref={(el) => { cryoGroupRefs.current[cb.id] = el; }} position={[cb.x, 0.62, cb.z]}>
          <mesh ref={(el) => { cryoHitRefs.current[cb.id] = el; }}>
            <cylinderGeometry args={[0.36, 0.38, 1.15, 16]} />
            <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.75} roughness={0.24} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.39, 0.39, 0.08, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.88} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.08, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.08, 0.11, 0.14, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.92} />
          </mesh>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.44, 0.035, 8, 22]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.85} />
          </mesh>
        </group>
      ))}

      {(layout.holoCovers ?? []).map((hc) => (
        <group key={hc.id}>
          <mesh position={[hc.switchX, 0.14, hc.switchZ]} receiveShadow>
            <cylinderGeometry args={[0.24, 0.32, 0.28, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.84} />
          </mesh>
          <mesh ref={(el) => { holoSwitchRefs.current[hc.id] = el; }} position={[hc.switchX, 1.35, hc.switchZ]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={1.25} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh ref={(el) => { holoWallRefs.current[hc.id] = el; }} position={[hc.x, hc.h * 0.5, hc.z]} visible={false}>
            <boxGeometry args={[hc.w, hc.h, hc.d]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {(layout.teleporters ?? []).map((tp, i) => (
        <group key={tp.id} position={[tp.x, 0.08, tp.z]}>
          <mesh position={[0, -0.03, 0]} receiveShadow>
            <cylinderGeometry args={[0.88, 0.96, 0.07, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.34} metalness={0.86} />
          </mesh>
          <mesh ref={(el) => { tpRingRefs.current[i] = el; }} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.48, 0.85, 28]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.88} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 1.85, 16, 1, true]} />
            <meshBasicMaterial color="#c084fc" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
