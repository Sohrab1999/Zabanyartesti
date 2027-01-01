"use client";

/**
 * HunterDrone + Radar Jammer Micro-Drone
 * رندر و حلقه سه‌بعدی پهپاد با تفکیک توابع به drone-logic.ts و drone-meshes.tsx
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneBridge } from "../types";
import { createEnemyState, stepEnemy, type EnemyState } from "../enemy";
import type { CageApi } from "./cage";
import { BASE_Z } from "../physics";
import { getMapLayout, hasLineOfSight } from "../layouts";
import {
  animateJammerDrone,
  CAGE_AIM_Y,
  DRONE_Y,
  SPAWN_X,
  SPAWN_Z,
  updateDroneEyeAndAura,
  updateTelegraphLaser,
  writeEnemyLoS,
  writeEnemyPhase,
  writeEnemyPos,
} from "./drone-logic";
import { DroneMeshes } from "./drone-meshes";

export interface EnemyApi {
  reset: (wave: number, speedMult: number) => void;
}

export function HunterDrone({
  bridge,
  apiRef,
  cageApi,
  registry,
}: {
  bridge: React.RefObject<SceneBridge>;
  apiRef: React.RefObject<EnemyApi | null>;
  cageApi: React.RefObject<CageApi | null>;
  registry?: React.RefObject<THREE.Mesh[]>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const jammerGroupRef = useRef<THREE.Group>(null);
  const jammerBodyRef = useRef<THREE.Mesh>(null);
  const jammerRingRef = useRef<THREE.Mesh>(null);
  const st = useRef<EnemyState | null>(null);
  const spawnIdx = useRef(0);
  const jammerClockRef = useRef(0);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const dirVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const m = jammerBodyRef.current;
    const list = registry?.current;
    if (!m || !list) return;
    m.userData.id = "jammer";
    if (!list.includes(m)) list.push(m);
    return () => {
      const idx = list.indexOf(m);
      if (idx >= 0) list.splice(idx, 1);
    };
  }, [registry]);

  useEffect(() => {
    apiRef.current = {
      reset: (wave, speedMult) => {
        const sx = SPAWN_X[spawnIdx.current++ % SPAWN_X.length]!;
        st.current = createEnemyState(wave, speedMult, { x: sx, y: DRONE_Y, z: SPAWN_Z });
        if (bridge.current) {
          bridge.current.enemyPhase = st.current.phase;
          bridge.current.enemyHasLoS = true;
        }
        if (groupRef.current) {
          groupRef.current.position.set(sx, DRONE_Y, SPAWN_Z);
          groupRef.current.visible = st.current.phase !== "off";
        }
        if (laserRef.current) laserRef.current.visible = false;
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, bridge]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const b = bridge.current;
    if (!g || !b) return;
    const dt = Math.min(delta, 0.05);

    jammerClockRef.current += dt;
    animateJammerDrone(jammerGroupRef.current, jammerRingRef.current, b, jammerClockRef.current);

    let s = st.current;
    if (!s) {
      s = createEnemyState(b.wave, b.enemySpeedMult, { x: SPAWN_X[0]!, y: DRONE_Y, z: SPAWN_Z });
      st.current = s;
    }

    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    const isCryoFrozen = nowMs < b.cryoUntil;

    const px = b.pos.x;
    const pz = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
    const layout = getMapLayout(b.mapId);
    const los = hasLineOfSight(s.pos.x, s.pos.z, px, pz, layout, b.holoCoverActiveUntil, nowMs, b.jumpY);
    if (b.enemyHasLoS !== los) writeEnemyLoS(b, los);

    const prevPhase = s.phase;
    const isAimedAtDrone =
      b.aimedId === "drone" ||
      b.aimedId === "jammer" ||
      (b.scoping && Math.abs(px - s.pos.x) < 1.8 && los);
    const nextPhase = isCryoFrozen
      ? s.phase
      : stepEnemy(s, { x: px, y: DRONE_Y, z: pz }, dt, {
          isAimedAtDrone,
          hasLoS: los,
          coverPillars: layout.boxes,
        });
    if (b.enemyPhase !== nextPhase) writeEnemyPhase(b, nextPhase);
    writeEnemyPos(b, s.pos.x, s.pos.z);

    if (prevPhase !== "throw" && nextPhase === "throw" && los) {
      cageApi.current?.launch(
        { x: s.pos.x, y: s.pos.y, z: s.pos.z },
        { x: px, y: CAGE_AIM_Y - b.crouchAmt * 0.4, z: pz },
        b.enemySpeedMult,
      );
    }

    if (nextPhase === "off") {
      if (g.visible) g.visible = false;
      if (laserRef.current?.visible) laserRef.current.visible = false;
      return;
    }
    g.visible = true;

    const bob = isCryoFrozen ? 0 : Math.sin(s.t * 3.8) * 0.09;
    g.position.set(s.pos.x, s.pos.y + bob, s.pos.z);
    g.rotation.y = Math.atan2(px - s.pos.x, pz - s.pos.z);

    if (ringRef.current && !isCryoFrozen) {
      const spinSpeed = nextPhase === "charge" ? 9 : nextPhase === "throw" ? 13 : 2.8;
      ringRef.current.rotation.z += dt * spinSpeed;
    }

    updateDroneEyeAndAura(eyeMatRef.current, auraRef.current, nextPhase, los, isCryoFrozen, s.t);

    updateTelegraphLaser(
      laserRef.current,
      s.pos.x,
      s.pos.y + bob,
      s.pos.z,
      px,
      CAGE_AIM_Y - b.crouchAmt * 0.45,
      pz,
      nextPhase === "charge" && los && !isCryoFrozen,
      s.t,
      upVec,
      dirVec,
    );
  });

  return (
    <DroneMeshes
      groupRef={groupRef}
      ringRef={ringRef}
      eyeMatRef={eyeMatRef}
      auraRef={auraRef}
      laserRef={laserRef}
      jammerGroupRef={jammerGroupRef}
      jammerBodyRef={jammerBodyRef}
      jammerRingRef={jammerRingRef}
    />
  );
}
