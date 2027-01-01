"use client";

/**
 * waterfall-landmark.tsx — نقطهٔ کانونی آبشار کوهستانی آلپ (`FPS v14 Phase 4 · v15 Phase 1`):
 * - صخره‌های `Triplanar + Baked Vertex AO` فاز ۱ و ۳
 * - پردهٔ آبشار با `Dual-Phase Flow Map` + حوضچهٔ بازتابی آسمان/IBL
 * - ذرات نرم مه با `SoftDepthCapture` ایزوله (`0.5×` در `Tier 0`) بدون WebGL Feedback.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";
import type { SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import { resolveBiomeHeightFog } from "./height-fog-shader";
import { createTriplanarRockMaterial } from "./triplanar-rock-shader";
import { buildNaturalBoulderGeometry } from "./horizon-geometry";
import { bakeGroundContactVertexAo } from "./vertex-ao-utils";
import { buildWaterfallTextures, resolveWaterfallRenderOptions } from "./waterfall-flow-map";
import { createPlungePoolMaterial, createWaterfallSheetMaterial } from "./waterfall-shaders";
import { SoftParticles } from "./soft-particles";
import { createSoftDepthCapture, isSoftDepthCaptureAllowed, type SoftDepthCaptureHandle } from "./soft-depth-capture";

const WATERFALL_POS: [number, number, number] = [36.0, 0, -66.0];
const WATERFALL_ROT: [number, number, number] = [0, -0.56, 0];
const RIM_BOULDERS: ReadonlyArray<[number, number, number, number, number, number]> = [
  [-5.2, 0.7, 2.2, 2.2, 1.5, 1.9], [5.4, 0.8, 2.0, 2.4, 1.7, 2.1],
  [-4.4, 0.5, 5.2, 1.5, 1.0, 1.4], [4.8, 0.55, 5.0, 1.6, 1.1, 1.5],
  [-1.2, 9.2, 0.65, 1.15, 0.85, 0.9], [1.55, 5.8, 0.85, 1.05, 0.78, 0.88],
];

function buildCurvedWaterfallSheet(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(7.2, 20.5, 16, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = 1 - (pos.getY(i) + 10.25) / 20.5;
    pos.setZ(i, Math.pow(t, 0.72) * 2.6 + Math.sin(x * 0.9 + t * 4.5) * 0.14);
  }
  geo.translate(0, 10.25, -0.3);
  geo.computeVertexNormals();
  return geo;
}

export function WaterfallLandmark({
  spec, quality, bridge,
}: { spec: MapSpec; quality: Quality; bridge?: RefObject<SceneBridge> }) {
  const { gl, scene, camera, size } = useThree();
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const mistGroupRef = useRef<THREE.Group>(null);
  const bouldersRef = useRef<THREE.InstancedMesh>(null);
  const frameSkipRef = useRef(0);
  const timeRef = useRef(0);

  const depthCaptureEnabled = isSoftDepthCaptureAllowed(quality, isSoftwareGl, 0);
  const options = useMemo(() => resolveWaterfallRenderOptions(quality, isSoftwareGl, 0), [quality, isSoftwareGl]);
  const textures = useMemo(() => buildWaterfallTextures(), []);
  const heightFog = useMemo(() => resolveBiomeHeightFog(spec, isSoftwareGl ? "low" : quality), [spec, quality, isSoftwareGl]);

  const depthHandle = useMemo<SoftDepthCaptureHandle | null>(() => {
    if (!depthCaptureEnabled || spec.id !== "range") return null;
    try {
      return createSoftDepthCapture(640, 360);
    } catch {
      return null;
    }
  }, [depthCaptureEnabled, spec.id]);

  const sheetGeo = useMemo(() => buildCurvedWaterfallSheet(), []);
  const rockGeo = useMemo(() => bakeGroundContactVertexAo(buildNaturalBoulderGeometry()), []);
  const poolGeo = useMemo(() => new THREE.CircleGeometry(9.2, 36), []);

  const sheetMat = useMemo(() => createWaterfallSheetMaterial(textures, options, spec), [textures, options, spec]);
  const poolMat = useMemo(() => createPlungePoolMaterial(textures, options, spec), [textures, options, spec]);
  const rockMat = useMemo(
    () => createTriplanarRockMaterial({ color: "#6d747d", vertexColors: true, roughness: 0.78, metalness: 0.14, quality, isSoftwareGl, heightFog }),
    [quality, isSoftwareGl, heightFog],
  );

  useEffect(() => {
    if (spec.id !== "range") return;
    const mesh = bouldersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    RIM_BOULDERS.forEach(([x, y, z, sx, sy, sz], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(i * 0.25, i * 1.15, (i % 2 === 0 ? 1 : -1) * 0.14);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [spec.id]);

  useEffect(() => () => {
    sheetGeo.dispose(); rockGeo.dispose(); poolGeo.dispose();
    sheetMat.dispose(); poolMat.dispose(); rockMat.dispose();
  }, [sheetGeo, rockGeo, poolGeo, sheetMat, poolMat, rockMat]);

  useEffect(() => () => { depthHandle?.dispose(); }, [depthHandle]);

  useEffect(() => {
    depthHandle?.resize(size.width, size.height);
  }, [depthHandle, size.width, size.height]);

  useFrame((_, delta) => {
    if (spec.id !== "range") return;
    timeRef.current += Math.min(delta, 0.05);
    const t = timeRef.current;
    const tier = bridge?.current?.perfBudgetTier ?? 0;
    const dual = quality === "high" && !isSoftwareGl && tier < 2 ? 1.0 : 0.0;
    sheetMat.uniforms.uTime.value = t;
    sheetMat.uniforms.uDualPhase.value = dual;
    poolMat.uniforms.uTime.value = t;
    poolMat.uniforms.uDualPhase.value = dual;
    if (depthHandle && isSoftDepthCaptureAllowed(quality, isSoftwareGl, tier) && (frameSkipRef.current++ & 1) === 0) {
      depthHandle.capture(gl, scene, camera, mistGroupRef.current);
    }
  });

  if (spec.id !== "range") return null;

  return (
    <group position={WATERFALL_POS} rotation={WATERFALL_ROT}>
      <mesh position={[0, 10.2, -3.2]} scale={[7.8, 12.6, 3.8]} geometry={rockGeo} material={rockMat} receiveShadow />
      <mesh position={[-6.4, 8.8, -1.2]} scale={[3.4, 10.6, 3.2]} geometry={rockGeo} material={rockMat} receiveShadow />
      <mesh position={[6.5, 9.4, -1.0]} scale={[3.6, 11.2, 3.4]} geometry={rockGeo} material={rockMat} receiveShadow />
      <instancedMesh ref={bouldersRef} args={[rockGeo, rockMat, RIM_BOULDERS.length]} receiveShadow />
      <mesh geometry={sheetGeo} material={sheetMat} />
      <mesh position={[0, 0.08, 3.2]} rotation={[-Math.PI / 2, 0, 0]} geometry={poolGeo} material={poolMat} />
      <group ref={mistGroupRef}>
        <SoftParticles
          mistColor={spec.fogColor} maxCount={options.mistCount} baseRadius={5.2} riseHeight={6.0}
          floorY={0.08} softness={2.2} softDepthAllowed={options.softDepthFade} depthTexture={depthHandle?.depthTexture ?? null} bridge={bridge}
        />
      </group>
    </group>
  );
}
