"use client";

/**
 * volumetric-god-rays.tsx — پرتوهای نور حجمی سبک (`1 Draw Call InstancedMesh`)
 * هم‌راستا با خورشید از میان درختان و صخره‌های آلپ (`FPS v14 Phase 5 · Item 9`).
 * در `low`، `Software WebGL` و `Tier 2+` غیرفعال می‌شود.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";
import type { SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import {
  ALPINE_GOD_RAY_SPOTS,
  OUTDOOR_RAY_MAPS,
  computeGodRayViewFactor,
  createGodRayMaterial,
  resolveGodRaysSunDirection,
  resolveGodRaysWaveScale,
} from "./god-rays-shader";

const _up = new THREE.Vector3(0, 1, 0);
const _camFwd = new THREE.Vector3();

export function VolumetricGodRays({
  spec,
  quality,
  bridge,
}: {
  spec: MapSpec;
  quality: Quality;
  bridge?: RefObject<SceneBridge>;
}) {
  const { camera } = useThree();
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const enabled = quality === "high" && !isSoftwareGl && OUTDOOR_RAY_MAPS.has(spec.id);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const toSunDir = useMemo(() => resolveGodRaysSunDirection(spec), [spec]);

  const rayGeo = useMemo(() => new THREE.CylinderGeometry(0.42, 1.45, 1, 16, 1, true), []);
  const rayMat = useMemo(() => createGodRayMaterial(spec.sunColor), [spec.sunColor]);

  useEffect(() => () => {
    rayGeo.dispose();
    rayMat.dispose();
  }, [rayGeo, rayMat]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!enabled || !mesh) return;
    const dummy = new THREE.Object3D();
    const quat = new THREE.Quaternion().setFromUnitVectors(_up, toSunDir);
    ALPINE_GOD_RAY_SPOTS.forEach((spot, i) => {
      dummy.position.set(spot.x, spot.y, spot.z);
      dummy.quaternion.copy(quat);
      dummy.scale.set(spot.radiusBottom * 0.72, spot.length, spot.radiusBottom * 0.72);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [enabled, toSunDir]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!enabled || !mesh) return;
    const b = bridge?.current;
    const tier = b?.perfBudgetTier ?? 0;
    const userOn = b?.userGodRaysEnabled ?? true;
    if (!userOn || tier >= 2) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mesh.count = tier === 1 ? Math.max(2, Math.floor(ALPINE_GOD_RAY_SPOTS.length * 0.6)) : ALPINE_GOD_RAY_SPOTS.length;

    timeRef.current += Math.min(delta, 0.05);
    camera.getWorldDirection(_camFwd);
    const viewFactor = computeGodRayViewFactor(_camFwd, toSunDir);
    const wave = b?.wave ?? 1;
    const waveScale = b?.waveGodRayMult ?? resolveGodRaysWaveScale(wave);

    rayMat.uniforms.uTime.value = timeRef.current;
    rayMat.uniforms.uIntensity.value = 0.095 * viewFactor * waveScale;
    rayMat.uniforms.uRayColor.value.set(wave > 6 ? "#7dd3fc" : wave > 3 ? "#fdba74" : spec.sunColor);
  });

  if (!enabled) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[rayGeo, rayMat, ALPINE_GOD_RAY_SPOTS.length]}
      frustumCulled={false}
      renderOrder={4}
    />
  );
}
