"use client";

/**
 * post-fx-pipeline.tsx — اتصال ایمن `EffectComposer` به React Three Fiber (`FPS v14 Phase 5 · Item 10`).
 * - در حالت `low` یا `Software WebGL` کامپوننت رانر اصلاً مانت نمی‌شود (صفر هوک و صفر سربار).
 * - در افت پویا به `Tier 2+` بدون ری‌رندر React مستقیماً با `gl.render(scene, camera)` رندر می‌کند.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Quality } from "../constants";
import type { SceneBridge } from "../types";
import { detectSoftwareWebGL } from "./pbr-noise";
import {
  POST_FX_DEFAULTS,
  createPostFxComposer,
  type PostFxBundle,
} from "./post-fx-config";

function PostFxComposerRunner({ bridge }: { bridge?: RefObject<SceneBridge> }) {
  const { gl, scene, camera, size } = useThree();
  const bundleRef = useRef<PostFxBundle | null>(null);
  const initSizeRef = useRef({ width: size.width, height: size.height });

  useEffect(() => {
    try {
      const { width, height } = initSizeRef.current;
      const bundle = createPostFxComposer(gl, scene, camera, width, height);
      bundleRef.current = bundle;
      return () => {
        bundle.dispose();
        bundleRef.current = null;
      };
    } catch {
      bundleRef.current = null;
      return undefined;
    }
  }, [gl, scene, camera]);

  useEffect(() => {
    const bundle = bundleRef.current;
    if (!bundle) return;
    const w = Math.max(1, Math.round(size.width));
    const h = Math.max(1, Math.round(size.height));
    const halfW = Math.max(1, Math.round(w * POST_FX_DEFAULTS.bloomResolutionScale));
    const halfH = Math.max(1, Math.round(h * POST_FX_DEFAULTS.bloomResolutionScale));
    bundle.composer.setSize(w, h);
    bundle.composer.setPixelRatio(gl.getPixelRatio());
    bundle.gtaoPass.setSize(halfW, halfH);
    bundle.bloomPass.resolution.set(halfW, halfH);
  }, [size.width, size.height, gl]);

  useFrame((_, delta) => {
    const bundle = bundleRef.current;
    const b = bridge?.current;
    const postFxEnabled = b?.perfPostFxEnabled ?? true;
    const userBloom = b?.userBloomEnabled ?? true;
    const profile = b?.userGraphicsProfile ?? "auto";
    if (!bundle || !postFxEnabled || (!userBloom && profile === "balanced")) {
      gl.render(scene, camera);
      return;
    }
    const baseAo = b?.perfAoEnabled ?? true;
    bundle.gtaoPass.enabled = profile === "balanced" ? false : profile === "ultra" ? true : baseAo;
    bundle.bloomPass.enabled = userBloom;
    bundle.composer.render(Math.min(delta, 0.05));
  }, 1);

  return null;
}

export function PostFxPipeline({
  quality,
  bridge,
}: {
  quality: Quality;
  bridge?: RefObject<SceneBridge>;
}) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  if (quality === "low" || isSoftwareGl) return null;
  return <PostFxComposerRunner bridge={bridge} />;
}
