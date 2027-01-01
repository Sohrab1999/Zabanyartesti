"use client";

/**
 * World Environment — نورپردازی استودیویی سه‌نقطه‌ای (`HemisphereLight` + `DirectionalLight` سایه‌دار + `Rim Light`)،
 * زمین PBR دارای `map` و `bumpMap` اختصاصی هر بایوم (`Ground`) و گنبد آسمان اتمسفریک (`Phase 1 FPS v9`).
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BiomeIblEnvironment } from "./sky-ibl-environment";
import { MapId, SceneBridge } from "../types";
import { MAPS, MapSpec } from "../maps";
import { buildGroundPbrTextures, detectSoftwareWebGL } from "./pbr-textures";
import { freezeStaticHierarchy } from "./world-static-props";
import { SHADOW_FRUSTUM_HALF, resolveShadowCameraTuning, type SunShadowSnapState, updateDynamicSunShadowFrustum } from "./shadow-lod-logic";
import { buildSkyDomeCanvasTexture, stepCloudUvDrift } from "./train-motion-logic";
import { applyHeightFogToMaterial, resolveBiomeHeightFog, updateSceneHeightFogScale } from "./height-fog-shader";
import { installPcssShadowPatch, resolveShadowConfig } from "./pcss-shadow-patch";
import {
  applyWaveAtmosphereToLights,
  createWaveAtmosphereRuntime,
  resolveWaveAtmosphereTarget,
  stepWaveAtmosphereRuntime,
} from "./wave-atmosphere-sync";
import { updateSceneLanternGlow } from "./arena-hdr-lanterns";
import type { Quality } from "../constants";
import { BASE_Z } from "../physics";

export const GROUND_PLANE_SIZE = 240;
export const SKY_DOME_RADIUS = 142;
export const GROUND_REPEAT_MEADOW = 44;
export const GROUND_REPEAT_TILE = 52;

function configureGroundTexture(tex: THREE.Texture, maxAniso: number, repeat: number): void {
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
}

export function StudioEnvironment({ spec }: { spec?: MapSpec }) {
  return <BiomeIblEnvironment spec={spec ?? MAPS.range} />;
}

export function DynamicAtmosphere({
  spec,
  bridge,
  quality = "high",
}: {
  spec: MapSpec;
  bridge: React.RefObject<SceneBridge>;
  quality?: Quality;
}) {
  const { scene } = useThree();
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const lastFogMultRef = useRef(-1);
  const snapRef = useRef<SunShadowSnapState>({ snappedX: 0, snappedZ: 0, initialized: false });
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const shadowCfg = useMemo(() => resolveShadowConfig(quality, isSoftwareGl), [quality, isSoftwareGl]);
  const waveRtRef = useRef(createWaveAtmosphereRuntime(spec, 1));

  useEffect(() => {
    installPcssShadowPatch(shadowCfg.pcssActive);
    const sun = sunRef.current;
    if (sun && !sun.target.parent) scene.add(sun.target);
    snapRef.current.initialized = false;
    lastFogMultRef.current = -1;
    waveRtRef.current = createWaveAtmosphereRuntime(spec, bridge.current?.wave ?? 1);
    applyWaveAtmosphereToLights(waveRtRef.current, sun, ambRef.current, hemiRef.current, spec);
  }, [spec, bridge, scene, shadowCfg.pcssActive]);

  useFrame((_, delta) => {
    const b = bridge.current;
    if (!b) return;
    const rt = waveRtRef.current;
    const target = resolveWaveAtmosphereTarget(spec, b.wave);
    stepWaveAtmosphereRuntime(rt, target, Math.min(delta, 0.05));
    applyWaveAtmosphereToLights(rt, sunRef.current, ambRef.current, hemiRef.current, spec);
    b.waveFogMult = rt.heightFogMult;
    b.waveLanternMult = rt.lanternBoost;
    b.waveGodRayMult = rt.godRaysMult;
    if (Math.abs(rt.heightFogMult - lastFogMultRef.current) > 0.015) {
      lastFogMultRef.current = rt.heightFogMult;
      updateSceneHeightFogScale(scene, rt.heightFogMult);
      updateSceneLanternGlow(scene, rt.lanternBoost);
    }
    if (shadowCfg.enabled && sunRef.current) {
      const worldZ = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
      const tuning = resolveShadowCameraTuning(quality, isSoftwareGl, b.perfBudgetTier ?? 0);
      updateDynamicSunShadowFrustum(sunRef.current, b.pos.x, worldZ, snapRef.current, undefined, tuning);
    }
  });

  return (
    <>
      <ambientLight ref={ambRef} intensity={spec.ambInt * 0.42} />
      <hemisphereLight
        ref={hemiRef}
        args={[spec.id === "range" ? spec.skyBot : spec.skyTop, spec.groundA, (spec.id === "range" ? 0.86 : 0.68) * 0.68]}
        position={[0, 25, 0]}
      />
      <directionalLight
        ref={sunRef} position={[11, 18, 10]} intensity={spec.sunInt * 0.92} color={spec.sunColor}
        castShadow={shadowCfg.enabled} shadow-mapSize={[shadowCfg.mapSize, shadowCfg.mapSize]}
        shadow-bias={shadowCfg.bias} shadow-normalBias={shadowCfg.normalBias} shadow-radius={shadowCfg.radius}
        shadow-camera-near={2} shadow-camera-far={44}
        shadow-camera-left={-SHADOW_FRUSTUM_HALF} shadow-camera-right={SHADOW_FRUSTUM_HALF}
        shadow-camera-top={SHADOW_FRUSTUM_HALF} shadow-camera-bottom={-SHADOW_FRUSTUM_HALF}
      />
      <directionalLight position={[-9, 10, -12]} intensity={spec.sunInt * 0.26} color={spec.id === "range" ? "#c7ecff" : spec.accentColor} />
    </>
  );
}

export function Ground({ spec }: { spec: MapSpec }) {
  const { gl } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const pbr = useMemo(() => buildGroundPbrTextures(spec), [spec]);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  const groundMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: pbr.map,
      bumpMap: pbr.bumpMap,
      bumpScale: pbr.bumpScale,
      roughness: pbr.roughness,
      metalness: pbr.metalness,
      fog: true,
    });
    if (!isSoftwareGl) {
      applyHeightFogToMaterial(mat, resolveBiomeHeightFog(spec, "high"));
    }
    return mat;
  }, [pbr, spec, isSoftwareGl]);

  useEffect(() => {
    freezeStaticHierarchy(meshRef.current);
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const rep = spec.id === "range" ? GROUND_REPEAT_MEADOW : GROUND_REPEAT_TILE;
    configureGroundTexture(pbr.map, maxAniso, rep);
    configureGroundTexture(pbr.bumpMap, maxAniso, rep);
  }, [pbr, gl, spec.id]);

  useEffect(() => () => { groundMat.dispose(); }, [groundMat]);

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow material={groundMat}>
      <planeGeometry args={[GROUND_PLANE_SIZE, GROUND_PLANE_SIZE]} />
    </mesh>
  );
}

export function SkyDome({ spec }: { spec: MapSpec }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const hasClouds = spec.id === "range" || spec.id === "arch" || spec.id === "dust";
  const tex = useMemo(
    () => buildSkyDomeCanvasTexture(spec.id, spec.skyTop, spec.skyBot, spec.fogColor, hasClouds),
    [spec.id, spec.skyTop, spec.skyBot, spec.fogColor, hasClouds],
  );

  useEffect(() => {
    freezeStaticHierarchy(meshRef.current);
    return () => { tex.dispose(); };
  }, [tex]);

  useFrame((_, delta) => {
    if (!hasClouds) return;
    stepCloudUvDrift(tex, Math.min(delta, 0.05), spec.id === "range");
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -20]} scale={[-1, 1, 1]}>
      <sphereGeometry args={[SKY_DOME_RADIUS, 28, 18]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
}

export function resolveMapSpec(mapId: MapId): MapSpec {
  return MAPS[mapId] ?? MAPS.range;
}
