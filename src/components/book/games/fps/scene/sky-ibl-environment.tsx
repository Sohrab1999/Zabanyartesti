"use client";

/**
 * sky-ibl-environment.tsx — کامپوننت سبک R3F برای پخت یک‌بارهٔ Sky/Biome IBL با `PMREMGenerator`
 * و اعمال صریح `ACESFilmicToneMapping`، `SRGBColorSpace` و Exposure اختصاصی هر نقشه (`FPS v14 Phase 0`).
 * هزینهٔ فریم‌به‌فریم: صفر (تنها هنگام بارگذاری یا تعویض نقشه اجرا می‌شود).
 */

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import { buildBiomeEnvironmentScene, resolveSkyIblConfig } from "./sky-ibl-logic";

export {
  OUTDOOR_SKY_MAP_IDS,
  buildBiomeEnvironmentScene,
  resolveBiomeExposure,
  resolveSkyIblConfig,
  type IblMode,
  type SkyIblConfig,
} from "./sky-ibl-logic";

export function BiomeIblEnvironment({ spec }: { spec: MapSpec }) {
  const { scene, gl } = useThree();

  useEffect(() => {
    const config = resolveSkyIblConfig(spec);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMappingExposure = config.exposure;

    let envRT: THREE.WebGLRenderTarget | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let built: ReturnType<typeof buildBiomeEnvironmentScene> | null = null;
    const prevEnv = scene.environment;
    const prevEnvIntensity = scene.environmentIntensity;

    try {
      pmrem = new THREE.PMREMGenerator(gl);
      pmrem.compileEquirectangularShader();
      built = buildBiomeEnvironmentScene(spec);
      envRT = pmrem.fromScene(built.envScene, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = config.envIntensity;
    } catch {
      // Fallback safe on headless/mock WebGL contexts
    }

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevEnvIntensity;
      envRT?.dispose();
      built?.cleanup();
      pmrem?.dispose();
    };
  }, [scene, gl, spec]);

  return null;
}
