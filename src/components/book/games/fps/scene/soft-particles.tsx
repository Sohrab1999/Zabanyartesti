"use client";

/**
 * soft-particles.tsx — سیستم ذرات Billboard مه و اسپری آبشار (`FPS v14 Phase 4 · Item 7`).
 * - رو به دوربین (`camera.quaternion`) با صفر تخصیص حافظه در حلقهٔ فریم
 * - در `Tier 0 / Tier 1` (و اتصال `depthTexture` در فاز ۵): Soft Depth Fade واقعی
 * - در `Tier 2+ / low / Software WebGL`: سقوط نرم به Alpha Edge Fade + کاهش تعداد ذرات.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneBridge } from "../types";
import { createMistParticleMaterial } from "./soft-particles-textures";

export interface SoftParticlesProps {
  mistColor: string;
  maxCount: number;
  baseRadius?: number;
  riseHeight?: number;
  floorY?: number;
  softness?: number;
  softDepthAllowed: boolean;
  depthTexture?: THREE.DepthTexture | null;
  bridge?: RefObject<SceneBridge>;
}

interface ParticleSeedArrays {
  phase: Float32Array;
  speed: Float32Array;
  angle: Float32Array;
  radius: Float32Array;
  baseScale: Float32Array;
  drift: Float32Array;
}

const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();

function seeded(i: number, salt: number): number {
  const n = Math.sin(i * 93.1 + salt * 41.7) * 43758.5453;
  return n - Math.floor(n);
}

function buildSeeds(count: number): ParticleSeedArrays {
  const phase = new Float32Array(count);
  const speed = new Float32Array(count);
  const angle = new Float32Array(count);
  const radius = new Float32Array(count);
  const baseScale = new Float32Array(count);
  const drift = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    phase[i] = seeded(i, 1);
    speed[i] = 0.14 + seeded(i, 2) * 0.14;
    angle[i] = seeded(i, 3) * Math.PI * 2;
    radius[i] = 0.25 + seeded(i, 4) * 0.75;
    baseScale[i] = 2.6 + seeded(i, 5) * 3.4;
    drift[i] = (seeded(i, 6) - 0.5) * 2.2;
  }
  return { phase, speed, angle, radius, baseScale, drift };
}

export function SoftParticles({
  mistColor,
  maxCount,
  baseRadius = 5.4,
  riseHeight = 6.2,
  floorY = 0.05,
  softness = 2.2,
  softDepthAllowed,
  depthTexture = null,
  bridge,
}: SoftParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const { camera, size } = useThree();

  const seeds = useMemo(() => buildSeeds(maxCount), [maxCount]);
  const opacityArray = useMemo(() => new Float32Array(maxCount), [maxCount]);
  const quadGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.setAttribute("aOpacity", new THREE.InstancedBufferAttribute(opacityArray, 1));
    return g;
  }, [opacityArray]);

  const material = useMemo(
    () =>
      createMistParticleMaterial({
        mistColor,
        softness,
        floorY,
        depthTexture: softDepthAllowed ? depthTexture : null,
      }),
    [mistColor, softness, floorY, softDepthAllowed, depthTexture],
  );

  useEffect(() => () => {
    quadGeo.dispose();
    material.dispose();
  }, [quadGeo, material]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;
    const t = timeRef.current;

    const tier = bridge?.current?.perfBudgetTier ?? 0;
    const activeCount = !softDepthAllowed
      ? Math.max(8, Math.round(maxCount * 0.5))
      : tier >= 2
        ? Math.max(10, Math.round(maxCount * 0.45))
        : tier === 1
          ? Math.max(14, Math.round(maxCount * 0.72))
          : maxCount;
    mesh.count = activeCount;

    const useDepth = softDepthAllowed && tier < 2 && depthTexture !== null;
    material.uniforms.uHasDepthTex.value = useDepth ? 1.0 : 0.0;
    if (useDepth) {
      const pCam = camera as THREE.PerspectiveCamera;
      material.uniforms.uCameraNear.value = pCam.near;
      material.uniforms.uCameraFar.value = pCam.far;
      material.uniforms.uResolution.value.set(size.width, size.height);
    }

    const q = camera.quaternion;
    for (let i = 0; i < activeCount; i++) {
      const life = (seeds.phase[i]! + t * seeds.speed[i]!) % 1;
      const r = seeds.radius[i]! * baseRadius * (0.75 + life * 0.8);
      const ang = seeds.angle[i]! + life * 0.45;
      _pos.set(
        Math.cos(ang) * r + seeds.drift[i]! * life,
        floorY + 0.35 + life * riseHeight,
        Math.sin(ang) * r * 0.72 + 1.4,
      );
      const s = seeds.baseScale[i]! * (0.72 + life * 1.15);
      _scale.set(s, s, 1);
      _mat.compose(_pos, q, _scale);
      mesh.setMatrixAt(i, _mat);
      opacityArray[i] = Math.sin(life * Math.PI) * 0.34;
    }

    mesh.instanceMatrix.needsUpdate = true;
    const opAttr = quadGeo.getAttribute("aOpacity") as THREE.InstancedBufferAttribute;
    opAttr.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[quadGeo, material, maxCount]}
      frustumCulled={false}
    />
  );
}
