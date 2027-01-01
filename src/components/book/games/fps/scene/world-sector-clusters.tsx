"use client";

/**
 * world-sector-clusters.tsx — خوشه‌بندی مکانی سازه‌های ایستا (`Sector Clusters`) با
 * `InstancedMesh`، کرهٔ احاطه‌کنندهٔ دقیق (`computeBoundingSphere`) و LOD + Frustum Culling (`FPS v13 Phase 2`).
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import { type MapBox, type MapLayout, isBoxWalkable } from "../layouts";
import type { buildWallPbrTextures } from "./pbr-textures";
import {
  SHARED_UNIT_BOX_GEO,
  computePerimeterWalls,
  resolveBoxInstanceColor,
} from "./world-static-logic";
import {
  evaluateSectorLodVisibility,
  partitionItemsIntoSectors,
  type SpatialSectorCluster,
} from "./shadow-lod-logic";

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function SectorClusterItem({
  cluster,
  spec,
  bodyMat,
  rimMat,
}: {
  cluster: SpatialSectorCluster<MapBox>;
  spec: MapSpec;
  bodyMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshStandardMaterial;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const rimRef = useRef<THREE.InstancedMesh>(null);
  const hasRimsRef = useRef(false);

  useEffect(() => {
    const body = bodyRef.current;
    const rim = rimRef.current;
    let rimCount = 0;

    if (body) {
      for (let i = 0; i < cluster.items.length; i++) {
        const bx = cluster.items[i]!;
        const bottomY = bx.bottomY ?? 0;
        const boxH = Math.max(0.22, bx.h - bottomY);
        _dummy.position.set(bx.x, bottomY + boxH * 0.5, bx.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(bx.w, boxH, bx.d);
        _dummy.updateMatrix();
        body.setMatrixAt(i, _dummy.matrix);
        resolveBoxInstanceColor(bx, spec, _color);
        body.setColorAt(i, _color);
      }
      body.count = cluster.items.length;
      body.instanceMatrix.needsUpdate = true;
      if (body.instanceColor) body.instanceColor.needsUpdate = true;
      body.computeBoundingSphere();
      body.updateMatrix();
      body.matrixAutoUpdate = false;
    }

    if (rim) {
      for (let i = 0; i < cluster.items.length; i++) {
        const bx = cluster.items[i]!;
        if (!isBoxWalkable(bx)) continue;
        _dummy.position.set(bx.x, bx.h + 0.015, bx.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(bx.w * 0.94, 0.03, bx.d * 0.94);
        _dummy.updateMatrix();
        rim.setMatrixAt(rimCount++, _dummy.matrix);
      }
      hasRimsRef.current = rimCount > 0;
      rim.count = rimCount;
      rim.visible = rimCount > 0;
      rim.instanceMatrix.needsUpdate = true;
      rim.computeBoundingSphere();
      rim.updateMatrix();
      rim.matrixAutoUpdate = false;
    }
  }, [cluster, spec]);

  useFrame(() => {
    const grp = groupRef.current;
    if (!grp) return;
    const lod = evaluateSectorLodVisibility(camera, cluster.center, cluster.radius);
    const visible = lod !== "culled";
    if (grp.visible !== visible) grp.visible = visible;
    if (visible && rimRef.current && hasRimsRef.current) {
      const showRim = lod === "high";
      if (rimRef.current.visible !== showRim) rimRef.current.visible = showRim;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={bodyRef} args={[SHARED_UNIT_BOX_GEO, bodyMat, Math.max(1, cluster.items.length)]} castShadow receiveShadow />
      <instancedMesh ref={rimRef} args={[SHARED_UNIT_BOX_GEO, rimMat, Math.max(1, cluster.items.length)]} receiveShadow />
    </group>
  );
}

export function SectorClusteredBoxes({
  layout,
  spec,
  wallPbr,
  hazardTex,
}: {
  layout: MapLayout;
  spec: MapSpec;
  wallPbr: ReturnType<typeof buildWallPbrTextures>;
  hazardTex: THREE.Texture;
}) {
  const perimeterRef = useRef<THREE.InstancedMesh>(null);
  const isTrainMap = spec.id === "range";
  const sectors = useMemo(() => partitionItemsIntoSectors(layout.boxes), [layout.boxes]);
  const walls = useMemo(() => computePerimeterWalls(layout.bounds), [layout.bounds]);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: wallPbr.map,
        bumpMap: wallPbr.bumpMap,
        bumpScale: wallPbr.bumpScale,
        emissive: spec.hasNeon ? spec.accentColor : spec.wallEmissive,
        emissiveIntensity: spec.hasNeon ? 0.08 : 0.02,
        roughness: wallPbr.roughness,
        metalness: wallPbr.metalness,
      }),
    [wallPbr, spec.hasNeon, spec.accentColor, spec.wallEmissive],
  );

  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isTrainMap ? "#ffffff" : spec.accentColor,
        map: isTrainMap ? hazardTex : null,
        emissive: isTrainMap ? "#000000" : spec.accentColor,
        emissiveIntensity: isTrainMap ? 0 : 0.06,
        roughness: isTrainMap ? 0.52 : 0.48,
        metalness: isTrainMap ? 0.18 : 0.32,
      }),
    [isTrainMap, spec.accentColor, hazardTex],
  );

  useEffect(() => () => { bodyMat.dispose(); rimMat.dispose(); }, [bodyMat, rimMat]);

  useEffect(() => {
    const mesh = perimeterRef.current;
    if (!mesh) return;
    _color.set(spec.wallColor);
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i]!;
      _dummy.position.set(w.pos[0], w.pos[1], w.pos[2]);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(w.size[0], w.size[1], w.size[2]);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
      mesh.setColorAt(i, _color);
    }
    mesh.count = walls.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
  }, [walls, spec.wallColor]);

  return (
    <>
      <instancedMesh ref={perimeterRef} args={[SHARED_UNIT_BOX_GEO, bodyMat, walls.length]} castShadow receiveShadow />
      {sectors.map((cluster) => (
        <SectorClusterItem key={cluster.key} cluster={cluster} spec={spec} bodyMat={bodyMat} rimMat={rimMat} />
      ))}
    </>
  );
}
