"use client";

/**
 * impact-decals.tsx — رد برخورد گلوله با استخر چرخشی ثابت (`Ring Buffer` ۲۰ تایی روی `1 Draw Call InstancedMesh`)
 * همراه با پف دود و جای سوختگی رویه‌ای بدون هیچ تخصیص حافظه (`Zero GC`) در حلقهٔ شلیک (`FPS v15 Phase 2`).
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneBridge } from "../types";

export const IMPACT_DECAL_CAPACITY = 20;

export interface ImpactDecalRingState {
  cursor: number;
  count: number;
  lastX: number;
  lastY: number;
  lastZ: number;
  lastLife: number;
}

export function createImpactDecalRingState(): ImpactDecalRingState {
  return { cursor: 0, count: 0, lastX: 0, lastY: -999, lastZ: 0, lastLife: 0 };
}

let cachedScorchTex: THREE.DataTexture | null = null;

/** تولید بافت رویه‌ای اثر سوختگی و دودهٔ برخورد گلوله (`SRGBColorSpace`) */
export function buildImpactScorchTexture(): THREE.DataTexture {
  if (cachedScorchTex) return cachedScorchTex;
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let iy = 0; iy < size; iy++) {
    const ny = (iy / (size - 1)) * 2 - 1;
    for (let ix = 0; ix < size; ix++) {
      const nx = (ix / (size - 1)) * 2 - 1;
      const d = Math.hypot(nx, ny);
      const radial = Math.max(0, 1 - d);
      const rim = d > 0.25 && d < 0.72 ? 0.85 : 1.0;
      const alpha = radial * radial * (3 - 2 * radial) * rim;
      const shade = d < 0.34 ? 18 : 58;
      const idx = (iy * size + ix) * 4;
      data[idx] = shade;
      data[idx + 1] = shade;
      data[idx + 2] = Math.round(shade * 0.94);
      data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 225);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  cachedScorchTex = tex;
  return tex;
}

const _normal = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();

/** ثبت یک رد برخورد جدید در `Ring Buffer` ثابت ۲۰تایی بدون تخصیص حافظه */
export function spawnImpactDecalRingBuffer(
  mesh: THREE.InstancedMesh,
  state: ImpactDecalRingState,
  from: readonly [number, number, number],
  to: readonly [number, number, number],
): number {
  const slot = state.cursor % IMPACT_DECAL_CAPACITY;
  state.cursor = (state.cursor + 1) % IMPACT_DECAL_CAPACITY;
  state.count = Math.min(IMPACT_DECAL_CAPACITY, state.count + 1);

  _normal.set(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
  if (_normal.lengthSq() < 1e-6) _normal.set(0, 0, 1);
  _normal.normalize();

  _quat.setFromUnitVectors(_zAxis, _normal);
  _pos.set(to[0] + _normal.x * 0.03, to[1] + _normal.y * 0.03, to[2] + _normal.z * 0.03);
  const s = 0.24 + (slot % 4) * 0.045;
  _scale.set(s, s, 1);
  _mat.compose(_pos, _quat, _scale);
  mesh.setMatrixAt(slot, _mat);
  mesh.count = state.count;
  mesh.instanceMatrix.needsUpdate = true;
  return slot;
}

export function ImpactDecals({ bridge }: { bridge: RefObject<SceneBridge> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<ImpactDecalRingState>(createImpactDecalRingState());

  const scorchTex = useMemo(() => buildImpactScorchTexture(), []);
  const quadGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const decalMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: scorchTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    [scorchTex],
  );

  useEffect(() => () => {
    quadGeo.dispose();
    decalMat.dispose();
  }, [quadGeo, decalMat]);

  useFrame(() => {
    const mesh = meshRef.current;
    const tr = bridge.current?.tracer;
    if (!mesh || !tr || tr.life <= 0) return;

    const st = ringRef.current;
    const isFreshShot =
      tr.life > st.lastLife + 0.2 ||
      Math.abs(tr.to[0] - st.lastX) > 0.05 ||
      Math.abs(tr.to[1] - st.lastY) > 0.05 ||
      Math.abs(tr.to[2] - st.lastZ) > 0.05;

    st.lastLife = tr.life;
    if (!isFreshShot) return;

    st.lastX = tr.to[0];
    st.lastY = tr.to[1];
    st.lastZ = tr.to[2];
    spawnImpactDecalRingBuffer(mesh, st, tr.from, tr.to);
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[quadGeo, decalMat, IMPACT_DECAL_CAPACITY]}
      frustumCulled={false}
    />
  );
}
