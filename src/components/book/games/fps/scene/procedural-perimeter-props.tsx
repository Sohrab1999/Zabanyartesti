"use client";

/**
 * procedural-perimeter-props.tsx — رندرر سبک `InstancedMesh` دکورهای محیطی رویه‌ای (`FPS v13 Phase 5`)
 * شامل درختان ۳جزئی، صخره‌ها، بوته/چمن، تیرهای برق/نئون، لوله‌های صنعتی و گل‌های حاشیه (`-90..90m`)
 * بدون `castShadow` و با همگام‌سازی زندهٔ `perfDecorDensity`.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../constants";
import { getMapLayout } from "../layouts";
import type { MapSpec } from "../maps";
import type { SceneBridge } from "../types";
import { buildNaturalBoulderGeometry } from "./horizon-geometry";
import { freezeStaticHierarchy } from "./world-static-logic";
import {
  applyPerimeterDensity,
  buildProceduralPerimeterPlan,
  populatePerimeterMeshes,
} from "./procedural-perimeter";

export function ProceduralPerimeterProps({
  spec,
  quality,
  bridge,
}: {
  spec: MapSpec;
  quality: Quality;
  bridge?: React.RefObject<SceneBridge>;
}) {
  const layout = useMemo(() => getMapLayout(spec.id), [spec.id]);
  const plan = useMemo(() => buildProceduralPerimeterPlan(spec.id, layout, quality), [spec.id, layout, quality]);
  const boulderGeo = useMemo(() => buildNaturalBoulderGeometry(), []);

  const rootRef = useRef<THREE.Group>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeLowRef = useRef<THREE.InstancedMesh>(null);
  const treeTopRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const tuftRef = useRef<THREE.InstancedMesh>(null);
  const poleMastRef = useRef<THREE.InstancedMesh>(null);
  const poleLampRef = useRef<THREE.InstancedMesh>(null);
  const pipeBodyRef = useRef<THREE.InstancedMesh>(null);
  const pipeCollarRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const lastDensityRef = useRef(1);

  const getRefs = () => ({
    treeTrunk: treeTrunkRef.current, treeLow: treeLowRef.current, treeTop: treeTopRef.current,
    rock: rockRef.current, tuft: tuftRef.current, poleMast: poleMastRef.current,
    poleLamp: poleLampRef.current, pipeBody: pipeBodyRef.current,
    pipeCollar: pipeCollarRef.current, flower: flowerRef.current,
  });

  useEffect(() => {
    populatePerimeterMeshes(getRefs(), plan);
    lastDensityRef.current = 1;
    freezeStaticHierarchy(rootRef.current);
  }, [plan]);

  useFrame(() => {
    const density = bridge?.current?.perfDecorDensity ?? 1;
    if (Math.abs(density - lastDensityRef.current) < 0.02) return;
    lastDensityRef.current = density;
    applyPerimeterDensity(getRefs(), plan, density);
  });

  const { theme } = plan;
  return (
    <group ref={rootRef}>
      {plan.trees.length > 0 && (
        <>
          <instancedMesh ref={treeTrunkRef} args={[undefined, undefined, plan.trees.length]}>
            <cylinderGeometry args={[0.22, 0.34, 2.1, 7]} />
            <meshStandardMaterial color={theme.trunkColor} roughness={0.92} />
          </instancedMesh>
          <instancedMesh ref={treeLowRef} args={[undefined, undefined, plan.trees.length]}>
            <coneGeometry args={[1.55, 2.8, 7]} />
            <meshStandardMaterial color="#ffffff" roughness={0.86} />
          </instancedMesh>
          <instancedMesh ref={treeTopRef} args={[undefined, undefined, plan.trees.length]}>
            <coneGeometry args={[1.18, 2.4, 7]} />
            <meshStandardMaterial color={theme.foliageTop} roughness={0.84} />
          </instancedMesh>
        </>
      )}
      {plan.rocks.length > 0 && (
        <instancedMesh ref={rockRef} args={[boulderGeo, undefined, plan.rocks.length]} receiveShadow>
          <meshStandardMaterial color="#ffffff" roughness={0.88} metalness={0.12} />
        </instancedMesh>
      )}
      {plan.tufts.length > 0 && (
        <instancedMesh ref={tuftRef} args={[undefined, undefined, plan.tufts.length]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </instancedMesh>
      )}
      {plan.poles.length > 0 && (
        <>
          <instancedMesh ref={poleMastRef} args={[undefined, undefined, plan.poles.length]}>
            <cylinderGeometry args={[0.1, 0.14, 5.5, 8]} />
            <meshStandardMaterial color={theme.poleColor} roughness={0.38} metalness={0.76} />
          </instancedMesh>
          <instancedMesh ref={poleLampRef} args={[undefined, undefined, plan.poles.length]}>
            <boxGeometry args={[0.72, 0.24, 0.26]} />
            <meshStandardMaterial color={theme.poleGlow} emissive={theme.poleGlow} emissiveIntensity={1.2} roughness={0.2} />
          </instancedMesh>
        </>
      )}
      {plan.pipes.length > 0 && (
        <>
          <instancedMesh ref={pipeBodyRef} args={[undefined, undefined, plan.pipes.length]}>
            <cylinderGeometry args={[0.26, 0.26, 4.2, 8]} />
            <meshStandardMaterial color={theme.pipeColor} roughness={0.36} metalness={0.78} />
          </instancedMesh>
          <instancedMesh ref={pipeCollarRef} args={[undefined, undefined, plan.pipes.length * 2]}>
            <cylinderGeometry args={[0.35, 0.35, 0.22, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.44} metalness={0.84} />
          </instancedMesh>
        </>
      )}
      {plan.flowers.length > 0 && (
        <instancedMesh ref={flowerRef} args={[undefined, undefined, plan.flowers.length]}>
          <dodecahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#ffffff" emissive={theme.flowerColor} emissiveIntensity={spec.hasNeon ? 0.55 : 0.14} roughness={0.72} />
        </instancedMesh>
      )}
    </group>
  );
}
