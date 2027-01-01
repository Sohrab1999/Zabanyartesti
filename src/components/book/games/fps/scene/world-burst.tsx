"use client";

/**
 * World Burst (`V6-OPT-1.3`) — کامپوننت انفجار ذرات مکعبی متلاشی‌شونده (`HitBurst`)
 * با توقف خودکار حلقهٔ `useFrame` در حالت بیکاری از طریق `burstActiveRef`.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BurstApi } from "../types";
import {
  BURST_FULL,
  BURST_LOW,
  BURST_WEAK,
  type Quality,
} from "../constants";
import {
  BurstParticle,
  initBurstPool,
  spawnBurstParticles,
  stepBurstInstances,
} from "./world-burst-logic";

export { stepBurstInstances, type BurstParticle } from "./world-burst-logic";

export function HitBurst({
  apiRef,
  quality,
}: {
  apiRef: React.RefObject<BurstApi | null>;
  quality: Quality;
}) {
  const count = quality === "low" ? BURST_LOW : BURST_FULL;
  const weakCount = Math.min(count, BURST_WEAK);
  const instRef = useRef<THREE.InstancedMesh>(null);
  const burstActiveRef = useRef(false);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pool = useMemo<BurstParticle[]>(() => initBurstPool(BURST_FULL), []);

  useEffect(() => {
    const im = instRef.current;
    if (im) {
      const hideDummy = new THREE.Object3D();
      hideDummy.position.set(0, -999, 0);
      hideDummy.scale.setScalar(0.0001);
      hideDummy.updateMatrix();
      for (let i = 0; i < count; i++) {
        im.setMatrixAt(i, hideDummy.matrix);
        im.setColorAt(i, pool[i]!.color);
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    apiRef.current = {
      fire: (origin: THREE.Vector3, strength = 1, customColorHex?: number) => {
        const active = strength < 0.6 ? weakCount : count;
        burstActiveRef.current = true;
        spawnBurstParticles(pool, count, active, origin, strength, customColorHex);
      },
    };
  }, [apiRef, pool, count, weakCount]);

  useFrame((_, delta) => {
    if (!burstActiveRef.current) return;
    const im = instRef.current;
    if (!im) return;
    const dt = Math.min(delta, 0.05);
    const anyAlive = stepBurstInstances(im, pool, count, dt, dummy);
    if (!anyAlive) {
      burstActiveRef.current = false;
    }
  });

  return (
    <instancedMesh ref={instRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.14, 0]} />
      <meshStandardMaterial
        roughness={0.18}
        metalness={0.58}
        emissive="#ffd28a"
        emissiveIntensity={1.18}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
