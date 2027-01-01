"use client";

/**
 * fps-viewport-3d.tsx — پوستهٔ کاملاً ایزولهٔ `<Canvas>` و صحنهٔ سه‌بعدی (`FPS v13 Phase 1`).
 * با `React.memo`، ثابت‌های پایدار دوربین/WebGL، پیش‌کامپایل شیدرها (`gl.compile`) و
 * عبور کال‌بک‌ها از طریق Ref، آپدیت‌های HUD حین حرکت هیچ ری‌رندری روی `<Canvas>` ایجاد نمی‌کنند.
 */

import { Suspense, memo, useCallback, useEffect, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Quality } from "../constants";
import type { MapId, SceneBridge } from "../types";
import type { EnemyApi } from "./drone";
import type { CageApi } from "./cage";
import { ArenaScene, type HitHandler } from "./input";
import { AdaptiveFpsGovernor } from "./world";
import { PostFxPipeline } from "./post-fx-pipeline";
import { PerfDebugOverlay } from "./perf-debug-overlay";
import { disposeCachedPbrTextures } from "./pbr-textures";
import {
  recordFrameSample,
  recordRenderIncrement,
  sharedFpsPerfTracker,
} from "./perf-metrics";

const VIEWPORT_CAMERA = { position: [0, 1.7, 7] as [number, number, number], fov: 62 };
const DPR_LOW: [number, number] = [1, 1.0];
const DPR_HIGH: [number, number] = [1, 1.5];
export const GL_LOW = {
  antialias: false,
  powerPreference: "high-performance" as const,
  toneMapping: THREE.ACESFilmicToneMapping,
  outputColorSpace: THREE.SRGBColorSpace,
  toneMappingExposure: 1.06,
};
export const GL_HIGH = {
  antialias: true,
  powerPreference: "high-performance" as const,
  toneMapping: THREE.ACESFilmicToneMapping,
  outputColorSpace: THREE.SRGBColorSpace,
  toneMappingExposure: 1.06,
};

export interface FpsViewportHandlers {
  onHit: HitHandler;
  onEmptyShot: () => void;
  canShoot: () => boolean;
  onCageLaunch: () => void;
  onReload: () => void;
  onEmp: () => void;
}

export interface FpsViewport3DProps {
  bridge: RefObject<SceneBridge>;
  mapId: MapId;
  quality: Quality;
  tapMode: boolean;
  sens: number;
  fov: number;
  paused: boolean;
  targetsKey: string;
  fireRef: RefObject<(() => void) | null>;
  enemyApiRef: RefObject<EnemyApi | null>;
  cageApiRef: RefObject<CageApi | null>;
  handlersRef: RefObject<FpsViewportHandlers>;
}

/** پیش‌کامپایل شیدرها در زمان لود یا تغییر نقشه برای حذف مکث فریم اول هنگام چرخش دوربین */
function ShaderPrecompiler({ mapId }: { mapId: MapId }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // ignore on headless/mock WebGL contexts
    }
  }, [gl, scene, camera, mapId]);
  return null;
}

/** نمونه‌برداری سبک آمار GPU (هر ۵۰۰ms بدون ساخت آبجکت در حلقهٔ فریم) */
function PerfMetricsSampler() {
  const { gl } = useThree();
  useFrame((_, delta) => {
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    recordFrameSample(
      sharedFpsPerfTracker,
      delta,
      {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      },
      nowMs,
    );
  });
  return null;
}

export const FpsViewport3D = memo(function FpsViewport3D({
  bridge,
  mapId,
  quality,
  tapMode,
  sens,
  fov,
  paused,
  targetsKey,
  fireRef,
  enemyApiRef,
  cageApiRef,
  handlersRef,
}: FpsViewport3DProps) {
  useEffect(() => {
    recordRenderIncrement(sharedFpsPerfTracker, "canvas");
  });

  useEffect(() => () => {
    disposeCachedPbrTextures();
  }, []);

  const handleHit = useCallback<HitHandler>(
    (id, isHeadshot) => handlersRef.current.onHit(id, isHeadshot),
    [handlersRef],
  );
  const handleEmptyShot = useCallback(() => handlersRef.current.onEmptyShot(), [handlersRef]);
  const handleCanShoot = useCallback(() => handlersRef.current.canShoot(), [handlersRef]);
  const handleCageLaunch = useCallback(() => handlersRef.current.onCageLaunch(), [handlersRef]);
  const handleReload = useCallback(() => handlersRef.current.onReload(), [handlersRef]);
  const handleEmp = useCallback(() => handlersRef.current.onEmp(), [handlersRef]);

  return (
    <>
      <Canvas
        frameloop={paused ? "never" : "always"}
        shadows={quality === "high" ? "percentage" : false}
        camera={VIEWPORT_CAMERA}
        dpr={quality === "low" ? DPR_LOW : DPR_HIGH}
        gl={quality === "high" ? GL_HIGH : GL_LOW}
      >
        <Suspense fallback={null}>
          <AdaptiveFpsGovernor quality={quality} bridge={bridge} />
          <PostFxPipeline quality={quality} bridge={bridge} />
          <ShaderPrecompiler mapId={mapId} />
          <PerfMetricsSampler />
          <ArenaScene
            bridge={bridge}
            tapMode={tapMode}
            sens={sens}
            fov={fov}
            targetsKey={targetsKey}
            onHit={handleHit}
            onEmptyShot={handleEmptyShot}
            canShoot={handleCanShoot}
            fireRef={fireRef}
            enemyApiRef={enemyApiRef}
            cageApiRef={cageApiRef}
            onCageLaunch={handleCageLaunch}
            onReload={handleReload}
            onEmp={handleEmp}
          />
        </Suspense>
      </Canvas>
      <PerfDebugOverlay bridge={bridge} />
    </>
  );
});
