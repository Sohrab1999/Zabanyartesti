"use client";

/**
 * ambient-wildlife.tsx — حیات محیطی سبک (`FPS v15 Phase 3`):
 * - پرندگان دوردست در `range` و `arch` (`1` Draw Call `InstancedMesh` با بال‌زدن در Vertex Shader، صفر سایه و صفر هزینهٔ CPU)
 * - برگ‌های در حال سقوط زیر `PINE_SPOTS`/`BROADLEAF_SPOTS` در `range` (`1` Draw Call `InstancedMesh`).
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";
import type { MapId, SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import { BROADLEAF_SPOTS, PINE_SPOTS } from "./train-foliage-instancing";

export const BIRD_COUNT = 8;
export const LEAF_COUNT = 24;

export interface WildlifePolicy {
  showBirds: boolean;
  showLeaves: boolean;
}

/** تعیین نمایش پرندگان/برگ‌ها بر اساس بایوم، کیفیت و بودجهٔ GPU */
export function shouldRenderWildlife(
  mapId: MapId,
  quality: Quality,
  isSoftwareGl: boolean,
  tier = 0,
): WildlifePolicy {
  if (quality !== "high" || isSoftwareGl || tier >= 3) {
    return { showBirds: false, showLeaves: false };
  }
  return {
    showBirds: mapId === "range" || mapId === "arch",
    showLeaves: mapId === "range" && tier < 2,
  };
}

/** شیدر بال‌زدن سبک در Vertex Shader (بدون محاسبهٔ استخوانی CPU) */
export const BIRD_FLAP_VERTEX = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  varying float vShade;
  void main() {
    vec3 p = position;
    float wingSpan = abs(p.x);
    float flap = sin(uTime * 5.2 + aPhase) * 0.42 * wingSpan;
    p.y += flap;
    vShade = 0.72 + 0.28 * clamp(wingSpan, 0.0, 1.0);
    vec4 mvPos = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const BIRD_FLAP_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vShade;
  void main() {
    gl_FragColor = vec4(uColor * vShade, 1.0);
  }
`;

export function createBirdWingMaterial(hexColor: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: BIRD_FLAP_VERTEX,
    fragmentShader: BIRD_FLAP_FRAGMENT,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(hexColor) },
    },
  });
}

function buildBirdGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  // دو مثلث بال V-شکل ساده
  const verts = new Float32Array([
    0.0, 0.0, -0.35,   -0.95, 0.08, 0.22,   0.0, 0.0, 0.25,
    0.0, 0.0, -0.35,    0.0, 0.0, 0.25,     0.95, 0.08, 0.22,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  const phases = new Float32Array(BIRD_COUNT);
  for (let i = 0; i < BIRD_COUNT; i++) phases[i] = i * 0.87;
  geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  geo.computeVertexNormals();
  return geo;
}

function seeded(i: number, salt: number): number {
  const n = Math.sin(i * 73.1 + salt * 29.7) * 43758.5453;
  return n - Math.floor(n);
}

const _dummy = new THREE.Object3D();

export function AmbientWildlife({
  spec,
  quality,
  bridge,
}: {
  spec: MapSpec;
  quality: Quality;
  bridge?: RefObject<SceneBridge>;
}) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const policy = useMemo(() => shouldRenderWildlife(spec.id, quality, isSoftwareGl, 0), [spec.id, quality, isSoftwareGl]);
  const rootRef = useRef<THREE.Group>(null);
  const birdsRef = useRef<THREE.InstancedMesh>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const birdGeo = useMemo(() => (policy.showBirds ? buildBirdGeometry() : null), [policy.showBirds]);
  const birdMat = useMemo(() => (policy.showBirds ? createBirdWingMaterial(spec.id === "arch" ? "#292524" : "#1e293b") : null), [policy.showBirds, spec.id]);
  const leafGeo = useMemo(() => (policy.showLeaves ? new THREE.PlaneGeometry(0.16, 0.09) : null), [policy.showLeaves]);
  const leafMat = useMemo(() => (policy.showLeaves ? new THREE.MeshBasicMaterial({ color: "#b7cf5b", side: THREE.DoubleSide, transparent: true, opacity: 0.82 }) : null), [policy.showLeaves]);
  const treeAnchors = useMemo(() => [...BROADLEAF_SPOTS, ...PINE_SPOTS], []);

  useEffect(() => () => {
    birdGeo?.dispose();
    birdMat?.dispose();
    leafGeo?.dispose();
    leafMat?.dispose();
  }, [birdGeo, birdMat, leafGeo, leafMat]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;
    const tier = bridge?.current?.perfBudgetTier ?? 0;
    if (tier >= 3) { root.visible = false; return; }
    root.visible = true;
    timeRef.current += Math.min(delta, 0.05);
    const t = timeRef.current;

    if (birdMat && birdsRef.current) {
      birdMat.uniforms.uTime.value = t;
      const bCount = tier >= 1 ? Math.max(4, Math.floor(BIRD_COUNT * 0.6)) : BIRD_COUNT;
      birdsRef.current.count = bCount;
      for (let i = 0; i < bCount; i++) {
        const ang = t * (0.14 + (i % 3) * 0.025) + i * 0.78;
        const rad = 28 + (i % 4) * 7.5;
        _dummy.position.set(Math.cos(ang) * rad, 18.5 + (i % 3) * 2.6 + Math.sin(t * 0.7 + i) * 0.9, -36 + Math.sin(ang) * rad * 0.65);
        _dummy.rotation.set(0, -ang + Math.PI * 0.5, 0);
        _dummy.scale.setScalar(0.95 + (i % 3) * 0.22);
        _dummy.updateMatrix();
        birdsRef.current.setMatrixAt(i, _dummy.matrix);
      }
      birdsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (leavesRef.current && policy.showLeaves) {
      leavesRef.current.visible = tier < 2;
      if (tier >= 2) return;
      for (let i = 0; i < LEAF_COUNT; i++) {
        const anchor = treeAnchors[i % treeAnchors.length]!;
        const fall = (t * (0.16 + seeded(i, 1) * 0.12) + seeded(i, 2)) % 1;
        _dummy.position.set(anchor[0] + Math.sin(t * 1.4 + i * 1.9) * 1.15, 5.2 * (1 - fall) + 0.15, anchor[1] + Math.cos(t * 0.9 + i) * 0.9);
        _dummy.rotation.set(t * 1.1 + i, t * 0.8, fall * 4.2);
        _dummy.scale.setScalar(0.85 + seeded(i, 3) * 0.55);
        _dummy.updateMatrix();
        leavesRef.current.setMatrixAt(i, _dummy.matrix);
      }
      leavesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!policy.showBirds && !policy.showLeaves) return null;

  return (
    <group ref={rootRef} name="ambient-wildlife">
      {policy.showBirds && birdGeo && birdMat && (
        <instancedMesh ref={birdsRef} args={[birdGeo, birdMat, BIRD_COUNT]} frustumCulled={false} />
      )}
      {policy.showLeaves && leafGeo && leafMat && (
        <instancedMesh ref={leavesRef} args={[leafGeo, leafMat, LEAF_COUNT]} frustumCulled={false} />
      )}
    </group>
  );
}
