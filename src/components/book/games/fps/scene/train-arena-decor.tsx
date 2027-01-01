"use client";

/**
 * train-arena-decor.tsx — دکوراسیون بهینه‌شدهٔ میدان «قطار آلپ» (`FPS v14 Phase 2`):
 * - حفظ ۶ `InstancedMesh` برای واگن‌ها/نرده‌ها + ۲ ریل/تراورس
 * - ارتقای پوشش گیاهی به درختان شاخه‌دار واقعی (`mergeGeometries`) + چمنزار مواج با باد در ۶ `InstancedMesh`
 * - صفر `castShadow` روی پوشش گیاهی/واگن‌ها و همگام‌سازی زندهٔ `perfDecorDensity` بدون ری‌رندر React.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";
import type { SceneBridge } from "../types";
import { buildHazardStripeTexture, buildWallPbrTextures } from "./pbr-textures";
import { detectSoftwareWebGL } from "./pbr-noise";
import { resolveBiomeHeightFog } from "./height-fog-shader";
import { freezeStaticHierarchy } from "./world-static-logic";
import { TRAIN_BATCH_COUNTS, populateTrainCarAndRailInstances } from "./train-arena-instancing";
import {
  BROADLEAF_SPOTS, FLOWER_SPOTS, GRASS_SPOTS, PINE_SPOTS,
  applyTrainDecorDensity, populateTrainFoliageInstances,
} from "./train-foliage-instancing";
import {
  TRAIN_BALLAST_LENGTH_M, TRAIN_BALLAST_XS, buildTrainBallastTexture,
  buildTrainRailStreakTexture, computeCyclicSleeperOffset, stepTrainUvScroll,
} from "./train-motion-logic";
import { buildFoliageTextures } from "./foliage-textures";
import { buildBranchingBroadleafTree, buildBranchingPineTree, buildGrassTuftGeometry } from "./foliage-geometry-builder";
import { createWindFoliageMaterial } from "./wind-sway-shader";
import { WaterfallLandmark } from "./waterfall-landmark";

export function AlpineTrainDecor({
  spec, quality, bridge,
}: { spec: MapSpec; quality: Quality; bridge?: React.RefObject<SceneBridge> }) {
  const rootRef = useRef<THREE.Group>(null);
  const carBodyRef = useRef<THREE.InstancedMesh>(null);
  const carStripeRef = useRef<THREE.InstancedMesh>(null);
  const carHatchRef = useRef<THREE.InstancedMesh>(null);
  const carWindowRef = useRef<THREE.InstancedMesh>(null);
  const handrailBarRef = useRef<THREE.InstancedMesh>(null);
  const handrailPostRef = useRef<THREE.InstancedMesh>(null);
  const steelRailRef = useRef<THREE.InstancedMesh>(null);
  const sleeperRef = useRef<THREE.InstancedMesh>(null);
  const sleeperGroupRef = useRef<THREE.Group>(null);
  const pineWoodRef = useRef<THREE.InstancedMesh>(null);
  const pineLeafRef = useRef<THREE.InstancedMesh>(null);
  const broadWoodRef = useRef<THREE.InstancedMesh>(null);
  const broadLeafRef = useRef<THREE.InstancedMesh>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const lastDensityRef = useRef(1);
  const motionTimeRef = useRef(0);

  const wallPbr = useMemo(() => buildWallPbrTextures(spec), [spec]);
  const hazardTex = useMemo(() => buildHazardStripeTexture(), []);
  const ballastTex = useMemo(() => buildTrainBallastTexture(), []);
  const railStreakTex = useMemo(() => buildTrainRailStreakTexture(), []);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const heightFog = useMemo(() => resolveBiomeHeightFog(spec, isSoftwareGl ? "low" : quality), [spec, quality, isSoftwareGl]);

  const foliageTex = useMemo(() => buildFoliageTextures(), []);
  const pineTree = useMemo(() => buildBranchingPineTree(), []);
  const broadTree = useMemo(() => buildBranchingBroadleafTree(), []);
  const grassBundle = useMemo(() => buildGrassTuftGeometry(), []);

  const pineLeafMat = useMemo(() => createWindFoliageMaterial({
    map: foliageTex.pineNeedleMap, alphaTest: 0.45, doubleSide: true,
    amplitude: quality === "low" ? 0.08 : 0.14, speed: 1.35, maxHeight: pineTree.maxHeight,
    heightFog, cacheTag: "pine",
  }), [foliageTex.pineNeedleMap, quality, pineTree.maxHeight, heightFog]);
  const broadLeafMat = useMemo(() => createWindFoliageMaterial({
    map: foliageTex.broadleafMap, alphaTest: 0.45, doubleSide: true,
    amplitude: quality === "low" ? 0.11 : 0.19, speed: 1.55, maxHeight: broadTree.maxHeight,
    heightFog, cacheTag: "broad",
  }), [foliageTex.broadleafMap, quality, broadTree.maxHeight, heightFog]);
  const grassMat = useMemo(() => createWindFoliageMaterial({
    map: foliageTex.grassBladeMap, alphaTest: 0.45, doubleSide: true,
    amplitude: quality === "low" ? 0.09 : 0.16, speed: 2.15, maxHeight: grassBundle.maxHeight,
    heightFog, cacheTag: "grass",
  }), [foliageTex.grassBladeMap, quality, grassBundle.maxHeight, heightFog]);
  const flowerMat = useMemo(() => createWindFoliageMaterial({
    color: "#f9d84a", emissive: "#d4a017", emissiveIntensity: 0.14, roughness: 0.72,
    amplitude: 0.08, speed: 2.35, maxHeight: 0.5, heightFog, cacheTag: "flower",
  }), [heightFog]);

  useEffect(() => () => {
    pineLeafMat.material.dispose(); broadLeafMat.material.dispose();
    grassMat.material.dispose(); flowerMat.material.dispose();
  }, [pineLeafMat, broadLeafMat, grassMat, flowerMat]);

  const pineCount = quality === "low" ? 8 : PINE_SPOTS.length;
  const broadCount = quality === "low" ? 6 : BROADLEAF_SPOTS.length;
  const flowerCount = quality === "low" ? 18 : FLOWER_SPOTS.length;
  const grassCount = quality === "low" ? 28 : GRASS_SPOTS.length;

  useEffect(() => {
    if (spec.id !== "range") return;
    populateTrainCarAndRailInstances({
      carBody: carBodyRef.current, carStripe: carStripeRef.current, carHatch: carHatchRef.current,
      carWindow: carWindowRef.current, handrailBar: handrailBarRef.current, handrailPost: handrailPostRef.current,
      steelRail: steelRailRef.current, sleeper: sleeperRef.current,
    });
    populateTrainFoliageInstances(
      { pineTrunk: pineWoodRef.current, pineLow: pineLeafRef.current, broadTrunk: broadWoodRef.current, broadCrown: broadLeafRef.current, flower: flowerRef.current, grass: grassRef.current },
      pineCount, broadCount, flowerCount, grassCount,
    );
    lastDensityRef.current = 1;
    freezeStaticHierarchy(rootRef.current);
    if (sleeperGroupRef.current) sleeperGroupRef.current.matrixAutoUpdate = true;
  }, [spec.id, pineCount, broadCount, flowerCount, grassCount]);

  useFrame((_, delta) => {
    if (spec.id !== "range") return;
    const dt = Math.min(delta, 0.05);
    motionTimeRef.current += dt;
    const t = motionTimeRef.current;
    stepTrainUvScroll(ballastTex, railStreakTex, dt);
    if (sleeperGroupRef.current) sleeperGroupRef.current.position.z = computeCyclicSleeperOffset(t);
    pineLeafMat.uniforms.uWindTime.value = t;
    broadLeafMat.uniforms.uWindTime.value = t;
    grassMat.uniforms.uWindTime.value = t;
    flowerMat.uniforms.uWindTime.value = t;
    const density = bridge?.current?.perfDecorDensity ?? 1;
    if (Math.abs(density - lastDensityRef.current) < 0.02) return;
    lastDensityRef.current = density;
    applyTrainDecorDensity(
      { pineTrunk: pineWoodRef.current, pineLow: pineLeafRef.current, broadTrunk: broadWoodRef.current, broadCrown: broadLeafRef.current, flower: flowerRef.current, grass: grassRef.current },
      pineCount, broadCount, flowerCount, density, grassCount,
    );
  });

  if (spec.id !== "range") return null;

  return (
    <group ref={rootRef}>
      <mesh position={[0, 0.015, -23.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36.4, 72.8]} />
        <meshStandardMaterial color="#2876cf" map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.032} roughness={0.34} metalness={0.44} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      {[-56.5, -43.5, -30.5, -17.5, -4.5, 11.8].map((hz, i) => (
        <mesh key={i} position={[0, 0.025, hz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[35.4, 0.56]} />
          <meshStandardMaterial map={hazardTex} roughness={0.44} metalness={0.22} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      ))}
      <instancedMesh ref={carBodyRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.carBodies]} receiveShadow>
        <boxGeometry args={[2.9, 2.35, 11.4]} />
        <meshStandardMaterial color="#246bc0" map={wallPbr.map} bumpMap={wallPbr.bumpMap} bumpScale={0.036} roughness={0.34} metalness={0.44} />
      </instancedMesh>
      <instancedMesh ref={carStripeRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.carStripes]}>
        <boxGeometry args={[2.95, 0.16, 11.35]} /><meshStandardMaterial color="#e6effa" roughness={0.42} metalness={0.18} />
      </instancedMesh>
      <instancedMesh ref={carHatchRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.carHatches]}>
        <boxGeometry args={[1.65, 0.18, 1.85]} /><meshStandardMaterial color="#1a4e91" roughness={0.38} metalness={0.5} />
      </instancedMesh>
      <instancedMesh ref={carWindowRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.carWindows]}>
        <boxGeometry args={[2.97, 0.72, 1.15]} /><meshStandardMaterial color="#132338" roughness={0.18} metalness={0.72} />
      </instancedMesh>
      <instancedMesh ref={handrailBarRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.handrailBars]}>
        <cylinderGeometry args={[0.045, 0.045, 1, 8]} /><meshStandardMaterial color="#f26f1d" roughness={0.34} metalness={0.32} />
      </instancedMesh>
      <instancedMesh ref={handrailPostRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.handrailPosts]}>
        <cylinderGeometry args={[0.045, 0.045, 0.46, 8]} /><meshStandardMaterial color="#f26f1d" roughness={0.34} metalness={0.32} />
      </instancedMesh>
      {TRAIN_BALLAST_XS.map((bx) => (
        <mesh key={bx} position={[bx, 0.018, -23.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.9, TRAIN_BALLAST_LENGTH_M]} />
          <meshStandardMaterial map={ballastTex} roughness={0.92} metalness={0.04} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      ))}
      <instancedMesh ref={steelRailRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.steelRails]}>
        <boxGeometry args={[0.12, 0.12, 78]} /><meshStandardMaterial color="#b4c6dc" map={railStreakTex} roughness={0.28} metalness={0.86} />
      </instancedMesh>
      <group ref={sleeperGroupRef}>
        <instancedMesh ref={sleeperRef} args={[undefined, undefined, TRAIN_BATCH_COUNTS.sleepers]}>
          <boxGeometry args={[1.65, 0.07, 0.24]} /><meshStandardMaterial color="#6d4c35" roughness={0.9} metalness={0.05} />
        </instancedMesh>
      </group>
      <instancedMesh ref={pineWoodRef} args={[pineTree.woodGeo, undefined, PINE_SPOTS.length]}>
        <meshStandardMaterial color="#6b4226" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={pineLeafRef} args={[pineTree.foliageGeo, pineLeafMat.material, PINE_SPOTS.length]} />
      <instancedMesh ref={broadWoodRef} args={[broadTree.woodGeo, undefined, BROADLEAF_SPOTS.length]}>
        <meshStandardMaterial color="#704628" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={broadLeafRef} args={[broadTree.foliageGeo, broadLeafMat.material, BROADLEAF_SPOTS.length]} />
      <instancedMesh ref={grassRef} args={[grassBundle.grassGeo, grassMat.material, GRASS_SPOTS.length]} />
      <instancedMesh ref={flowerRef} args={[undefined, flowerMat.material, FLOWER_SPOTS.length]}>
        <dodecahedronGeometry args={[0.28, 0]} />
      </instancedMesh>
      <WaterfallLandmark spec={spec} quality={quality} bridge={bridge} />
    </group>
  );
}
