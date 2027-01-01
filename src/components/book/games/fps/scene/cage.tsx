"use client";

/**
 * Cage — قفس واژهٔ پرتابی پهپاد تعقیب‌گر
 * منطق و هلپرهای bridge به scene/cage-logic.ts تفکیک شده‌اند
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BurstApi, SceneBridge } from "../types";
import { cageEta, createCageState, stepCage, type CageState, type CageVec3 } from "../cage";
import {
  CAGE_TARGET_Y,
  deactivateCage,
  flagCageHit,
  flagCageWhiff,
  writeCageEta,
  writeCagePos,
} from "./cage-logic";

export interface CageApi {
  launch: (from: CageVec3, to: CageVec3, speedMult: number) => void;
  destroy: () => boolean;
}

export function Cage({
  bridge,
  registry,
  burstApi,
  apiRef,
  onLaunch,
}: {
  bridge: React.RefObject<SceneBridge>;
  registry: React.RefObject<THREE.Mesh[]>;
  burstApi: React.RefObject<BurstApi | null>;
  apiRef: React.RefObject<CageApi | null>;
  onLaunch: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const st = useRef<CageState | null>(null);
  const pending = useRef<{ from: CageVec3; to: CageVec3; speedMult: number } | null>(null);
  const inRegistry = useRef(false);
  const v3 = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const m = bodyRef.current;
    if (!m) return;
    m.userData.id = "cage";
    const list = registry.current;
    return () => {
      const i = list?.indexOf(m) ?? -1;
      if (i >= 0) list?.splice(i, 1);
      inRegistry.current = false;
    };
  }, [registry]);

  useEffect(() => {
    apiRef.current = {
      launch: (from, to, speedMult) => {
        pending.current = { from, to, speedMult };
      },
      destroy: () => {
        const s = st.current;
        if (!s || !s.active) return false;
        burstApi.current?.fire(v3.set(s.x, s.y, s.z), 0.7);
        deactivateCage(st, bodyRef.current, registry, inRegistry, groupRef.current);
        return true;
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, burstApi, v3, registry, onLaunch]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const b = bridge.current;
    if (!g || !b) return;

    const p = pending.current;
    if (p) {
      pending.current = null;
      writeCagePos(b, p.from.x, p.from.z);
      st.current = createCageState(p.from, p.to, p.speedMult);
      onLaunch();
    }

    const s = st.current;
    if (!s || !s.active) {
      if (b.cageEta !== 0) writeCageEta(b, 0);
      return;
    }

    const px = b.pos.x;
    const pz = 7 + (1 - b.laneK) * 4.2 + b.pos.z;
    const py = CAGE_TARGET_Y - b.crouchAmt * 0.62;
    const isDucking = b.crouchAmt > 0.45 || b.slideTimer > 0;

    const ev = stepCage(s, px, py, pz, Math.min(delta, 0.05), isDucking);
    writeCagePos(b, s.x, s.z);
    if (ev === "hit") {
      flagCageHit(b);
      burstApi.current?.fire(v3.set(s.x, s.y, s.z), 0.6);
      deactivateCage(st, bodyRef.current, registry, inRegistry, g);
      return;
    }
    if (ev === "whiff") {
      flagCageWhiff(b);
      deactivateCage(st, bodyRef.current, registry, inRegistry, g);
      return;
    }

    const list = registry.current;
    const m = bodyRef.current;
    if (!inRegistry.current && list && m) {
      list.push(m);
      inRegistry.current = true;
    }

    writeCageEta(b, Math.round(cageEta(s) * 100) / 100);

    g.visible = true;
    g.position.set(s.x, s.y, s.z);
    g.rotation.y = s.spin;
    if (ringARef.current) ringARef.current.rotation.x = s.spin * 0.9;
    if (ringBRef.current) ringBRef.current.rotation.z = -s.spin * 1.2;
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={bodyRef}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshBasicMaterial color="#f59e0b" wireframe transparent opacity={0.95} />
      </mesh>
      <mesh ref={ringARef}>
        <torusGeometry args={[0.52, 0.018, 6, 24]} />
        <meshStandardMaterial color="#92400e" roughness={0.4} metalness={0.7} emissive="#f59e0b" emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={ringBRef} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.52, 0.018, 6, 24]} />
        <meshStandardMaterial color="#92400e" roughness={0.4} metalness={0.7} emissive="#f59e0b" emissiveIntensity={0.35} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#78350f" emissive="#fbbf24" emissiveIntensity={2.1} roughness={0.3} />
      </mesh>
    </group>
  );
}
