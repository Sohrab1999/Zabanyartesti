"use client";

/**
 * World Horizon — رشته‌کوه سه‌بعدی پیوستهٔ ۳۶۰ درجه با رنگ‌آمیزی ارتفاعی رئوس (`Vertex Colors`)،
 * خورشید/سیارهٔ چندلایه با هالهٔ اتمسفریک (`AdditiveBlending Corona`) و صخره‌های چندوجهی طبیعی (`VIS-06` · `Phase 3 FPS v9`).
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MapSpec } from "../maps";
import { ENV_ROCKS, ENV_TUFTS, type Quality } from "../constants";
import { freezeStaticHierarchy, resolveHorizonPalette } from "./world-static-props";
import { buildMountainRingGeometry, buildNaturalBoulderGeometry } from "./horizon-geometry";
import { detectSoftwareWebGL } from "./pbr-noise";
import { resolveBiomeHeightFog } from "./height-fog-shader";
import { createTriplanarRockMaterial } from "./triplanar-rock-shader";
import { bakeGroundContactVertexAo, bakeMountainCreviceVertexAo } from "./vertex-ao-utils";

export const HORIZON_PEAKS: ReadonlyArray<[number, number, number, number]> = [
  [-74, -92, 14.5, 19],
  [-46, -104, 16.5, 24],
  [-14, -108, 18.5, 28],
  [18, -106, 17.5, 25.5],
  [48, -98, 16, 22],
  [74, -88, 14, 18.5],
  [-92, -38, 13.5, 16.5],
  [92, -38, 13.5, 16.5],
];

/** مختصات حاشیهٔ امن بیرونی Mega-Arenaها (`|x| >= 38` یا `z <= -64` / `z >= 18`) برای صفر تداخل با سازه‌ها (`SYS-MAP-06`) */
export const ROCK_SPOTS: ReadonlyArray<[number, number, number, number]> = [
  [-38.8, -14.5, 0.56, 0.4],
  [38.8, -16.8, 0.62, 1.1],
  [-39.4, 4.2, 0.48, 2.2],
  [39.4, 6.4, 0.54, 0.8],
  [-38.6, -38.6, 0.46, 1.7],
  [38.6, -40.4, 0.52, 2.6],
  [-22.8, 19.2, 0.44, 0.3],
  [22.8, 19.6, 0.48, 1.9],
  [1.2, -65.4, 0.46, 2.9],
];

export const TUFT_SPOTS: ReadonlyArray<[number, number, number]> = [
  [-38.4, -4.2, 0.2],
  [38.6, -3.8, 1.0],
  [-39.2, 10.8, 2.1],
  [39.2, 10.4, 0.6],
  [-24.2, -64.6, 1.4],
  [24.5, -64.8, 2.5],
  [-18.8, 18.8, 0.9],
  [18.8, 19.1, 1.8],
  [-39.0, -28.4, 2.8],
  [39.0, -26.6, 0.4],
];

function populateEnvironmentInstances(
  foothillsMesh: THREE.InstancedMesh | null,
  rocksMesh: THREE.InstancedMesh | null,
  tuftsMesh: THREE.InstancedMesh | null,
  rockCount: number,
  tuftCount: number,
  showTufts: boolean,
): void {
  const dummy = new THREE.Object3D();
  if (foothillsMesh) {
    HORIZON_PEAKS.forEach(([x, z, r, h], i) => {
      dummy.position.set(x * 0.88, h * 0.22 - 0.6, z * 0.88);
      dummy.rotation.set(0.08 * (i % 3), i * 1.15, -0.06 * ((i + 1) % 3));
      dummy.scale.set(r * 0.72, h * 0.48, r * 0.64);
      dummy.updateMatrix();
      foothillsMesh.setMatrixAt(i, dummy.matrix);
    });
    foothillsMesh.instanceMatrix.needsUpdate = true;
    foothillsMesh.computeBoundingSphere();
  }
  if (rocksMesh) {
    for (let i = 0; i < rockCount && i < ROCK_SPOTS.length; i++) {
      const [x, z, s, rot] = ROCK_SPOTS[i]!;
      dummy.position.set(x, s * 0.34, z);
      dummy.rotation.set(rot * 0.18, rot, rot * 0.22);
      dummy.scale.set(s * 1.38, s * 0.84, s * 1.16);
      dummy.updateMatrix();
      rocksMesh.setMatrixAt(i, dummy.matrix);
    }
    rocksMesh.count = rockCount;
    rocksMesh.instanceMatrix.needsUpdate = true;
    rocksMesh.computeBoundingSphere();
  }
  if (tuftsMesh && showTufts) {
    for (let i = 0; i < tuftCount && i < TUFT_SPOTS.length; i++) {
      const [x, z, rot] = TUFT_SPOTS[i]!;
      dummy.position.set(x, 0.2, z);
      dummy.rotation.set(0.08, rot, -0.06);
      dummy.scale.set(1.15, 0.95, 1.15);
      dummy.updateMatrix();
      tuftsMesh.setMatrixAt(i, dummy.matrix);
    }
    tuftsMesh.count = tuftCount;
    tuftsMesh.instanceMatrix.needsUpdate = true;
    tuftsMesh.computeBoundingSphere();
  }
}

export function HorizonScenery({ spec, quality }: { spec: MapSpec; quality: Quality }) {
  const tier = quality === "low" ? 0 : 2;
  const rockCount = ENV_ROCKS[tier]!;
  const tuftCount = ENV_TUFTS[tier]!;
  const palette = resolveHorizonPalette(spec);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const heightFog = useMemo(() => resolveBiomeHeightFog(spec, quality), [spec, quality]);

  const mountainGeo = useMemo(() => bakeMountainCreviceVertexAo(buildMountainRingGeometry(spec, palette)), [spec, palette]);
  const boulderGeo = useMemo(() => bakeGroundContactVertexAo(buildNaturalBoulderGeometry()), []);

  // متریال‌های Triplanar + Displacement + Height Fog + Baked Vertex AO (FPS v14 Phase 1 & 3)
  const mountainMat = useMemo(
    () =>
      createTriplanarRockMaterial({
        vertexColors: true, roughness: 0.88, metalness: 0.12,
        emissive: spec.hasNeon ? spec.accentColor : undefined, emissiveIntensity: spec.hasNeon ? 0.08 : 0,
        quality, isSoftwareGl, isMountain: true, heightFog,
      }),
    [spec.hasNeon, spec.accentColor, quality, isSoftwareGl, heightFog],
  );
  const foothillMat = useMemo(
    () =>
      createTriplanarRockMaterial({
        color: palette.peakColor, vertexColors: true, roughness: 0.92, metalness: 0.08, quality, isSoftwareGl, heightFog,
      }),
    [palette.peakColor, quality, isSoftwareGl, heightFog],
  );
  const rockMat = useMemo(
    () =>
      createTriplanarRockMaterial({
        color: palette.rockColor, vertexColors: true, roughness: 0.86, metalness: 0.14, quality, isSoftwareGl, heightFog,
      }),
    [palette.rockColor, quality, isSoftwareGl, heightFog],
  );

  useEffect(() => () => { mountainMat.dispose(); foothillMat.dispose(); rockMat.dispose(); }, [mountainMat, foothillMat, rockMat]);

  const groupRef = useRef<THREE.Group>(null);
  const foothillsRef = useRef<THREE.InstancedMesh>(null);
  const rocksRef = useRef<THREE.InstancedMesh>(null);
  const tuftsRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    populateEnvironmentInstances(foothillsRef.current, rocksRef.current, tuftsRef.current, rockCount, tuftCount, palette.showTufts);
    freezeStaticHierarchy(groupRef.current);
  }, [rockCount, tuftCount, palette.showTufts]);

  return (
    <group ref={groupRef}>
      <mesh geometry={mountainGeo} material={mountainMat} receiveShadow />
      <instancedMesh ref={foothillsRef} args={[boulderGeo, foothillMat, HORIZON_PEAKS.length]} receiveShadow />
      <group position={[-32, 30, -82]} visible={palette.showCelestialOrb}>
        <mesh>
          <sphereGeometry args={[palette.celestialRadius, 28, 28]} />
          <meshBasicMaterial color={palette.celestialColor} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[palette.celestialRadius * 1.24, 24, 24]} />
          <meshBasicMaterial color={palette.celestialColor} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[palette.celestialRadius * 1.68, 24, 24]} />
          <meshBasicMaterial color={spec.sunColor} transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </mesh>
      </group>
      <instancedMesh ref={rocksRef} args={[boulderGeo, rockMat, ROCK_SPOTS.length]} receiveShadow />
      {palette.showTufts && (
        <instancedMesh ref={tuftsRef} args={[undefined, undefined, TUFT_SPOTS.length]}>
          <dodecahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color={spec.id === "range" ? "#15803d" : "#4d7c0f"} roughness={0.9} />
        </instancedMesh>
      )}
    </group>
  );
}
