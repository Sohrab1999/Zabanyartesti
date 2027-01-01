"use client";

/**
 * AdaptiveFpsGovernor — فرماندار تطبیقی چندمرحله‌ای نرخ فریم و بودجهٔ GPU (`FPS v13 Phase 2`)
 * زیر ۵۰ FPS به‌صورت مرحله‌ای `dpr` → `shadowMap` → `perfDecorDensity` را کاهش می‌دهد
 * و بالای ۵۷ FPS بازیابی می‌کند؛ بدون هیچ Re-render ری‌اکتی.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Quality } from "../constants";
import type { SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import {
  createGpuBudgetState,
  resetGpuBudgetForQuality,
  stepGpuBudgetGovernor,
  type GpuBudgetOutput,
  type GpuBudgetState,
} from "./gpu-budget-governor";

function readDevicePixelRatio(): number {
  return typeof window !== "undefined" && Number.isFinite(window.devicePixelRatio)
    ? window.devicePixelRatio
    : 1;
}

function applyGpuBudget(
  gl: { setPixelRatio: (dpr: number) => void; shadowMap: { enabled: boolean; needsUpdate: boolean } },
  bridge: RefObject<SceneBridge> | undefined,
  budget: GpuBudgetOutput,
): void {
  gl.setPixelRatio(budget.dpr);
  if (gl.shadowMap.enabled !== budget.shadowsEnabled) {
    gl.shadowMap.enabled = budget.shadowsEnabled;
    gl.shadowMap.needsUpdate = true;
  }
  if (bridge?.current) {
    bridge.current.perfBudgetTier = budget.tier;
    bridge.current.perfDecorDensity = budget.decorDensity;
    bridge.current.perfPostFxEnabled = budget.postFxEnabled;
    bridge.current.perfAoEnabled = budget.aoEnabled;
  }
}

export function AdaptiveFpsGovernor({
  quality,
  bridge,
}: {
  quality: Quality;
  bridge?: RefObject<SceneBridge>;
}) {
  const gl = useThree((state) => state.gl);
  const stateRef = useRef<GpuBudgetState | null>(null);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  useEffect(() => {
    const dpr = readDevicePixelRatio();
    if (!stateRef.current) {
      stateRef.current = createGpuBudgetState(quality, dpr, isSoftwareGl);
      applyGpuBudget(gl, bridge, stateRef.current.current);
      return;
    }
    const next = resetGpuBudgetForQuality(stateRef.current, quality, dpr, isSoftwareGl);
    applyGpuBudget(gl, bridge, next);
  }, [quality, gl, bridge, isSoftwareGl]);

  useFrame((_, delta) => {
    const dpr = readDevicePixelRatio();
    if (!stateRef.current) {
      stateRef.current = createGpuBudgetState(quality, dpr, isSoftwareGl);
    }
    const next = stepGpuBudgetGovernor(stateRef.current, delta, quality, dpr, isSoftwareGl);
    if (next !== null) {
      applyGpuBudget(gl, bridge, next);
    }
  });

  return null;
}
