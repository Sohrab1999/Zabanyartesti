/**
 * sky-ibl-logic.ts — پیکربندی قطعی IBL مبتنی بر آسمان (`Sky`) یا استودیوی رنگی بایوم (`ColorEnvironment` + `RoomEnvironment`)
 * و Exposure کالیبره‌شدهٔ ACES Filmic برای تمام ۸ نقشه (`FPS v14 Phase 0`).
 */

import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { ColorEnvironment } from "three/addons/environments/ColorEnvironment.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { MapId } from "../types";
import type { MapSpec } from "../maps";

export const OUTDOOR_SKY_MAP_IDS: ReadonlySet<MapId> = new Set<MapId>([
  "range",
  "arch",
  "dust",
  "snow",
]);

export type IblMode = "sky" | "biome-studio";

export interface SkyIblConfig {
  mode: IblMode;
  exposure: number;
  envIntensity: number;
  turbidity: number;
  rayleigh: number;
  mieCoefficient: number;
  mieDirectionalG: number;
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  groundTint: string;
  skyTint: string;
}

const BIOME_EXPOSURE: Record<MapId, number> = {
  range: 0.92,
  arch: 0.88,
  dust: 0.84,
  snow: 0.96,
  cyber: 1.12,
  orbital: 1.1,
  citadel: 1.02,
  nexus: 1.1,
};

const BIOME_ENV_INTENSITY: Record<MapId, number> = {
  range: 0.62,
  arch: 0.58,
  dust: 0.54,
  snow: 0.68,
  cyber: 0.72,
  orbital: 0.76,
  citadel: 0.68,
  nexus: 0.74,
};

const OUTDOOR_SKY_PARAMS: Record<string, Pick<SkyIblConfig, "turbidity" | "rayleigh" | "mieCoefficient" | "mieDirectionalG" | "sunElevationDeg" | "sunAzimuthDeg">> = {
  range: { turbidity: 3.2, rayleigh: 1.45, mieCoefficient: 0.0045, mieDirectionalG: 0.78, sunElevationDeg: 34, sunAzimuthDeg: -24 },
  arch: { turbidity: 7.5, rayleigh: 2.4, mieCoefficient: 0.008, mieDirectionalG: 0.82, sunElevationDeg: 14, sunAzimuthDeg: -38 },
  dust: { turbidity: 10.5, rayleigh: 2.1, mieCoefficient: 0.012, mieDirectionalG: 0.84, sunElevationDeg: 24, sunAzimuthDeg: -30 },
  snow: { turbidity: 2.2, rayleigh: 0.9, mieCoefficient: 0.003, mieDirectionalG: 0.74, sunElevationDeg: 10, sunAzimuthDeg: -18 },
};

/** بازگرداندن ضریب Exposure کالیبره‌شدهٔ ACES Filmic برای هر نقشه */
export function resolveBiomeExposure(mapId: MapId): number {
  return BIOME_EXPOSURE[mapId] ?? 1.06;
}

/** تولید پیکربندی قطعی IBL (آسمان فیزیکی یا استودیوی رنگی بایوم) بدون هیچ وابستگی خارجی */
export function resolveSkyIblConfig(spec: MapSpec): SkyIblConfig {
  const exposure = resolveBiomeExposure(spec.id);
  const envIntensity = BIOME_ENV_INTENSITY[spec.id] ?? 0.88;
  const skyParams = OUTDOOR_SKY_MAP_IDS.has(spec.id) ? OUTDOOR_SKY_PARAMS[spec.id] : undefined;

  if (!skyParams) {
    return {
      mode: "biome-studio",
      exposure,
      envIntensity,
      turbidity: 2.0,
      rayleigh: 1.0,
      mieCoefficient: 0.005,
      mieDirectionalG: 0.8,
      sunElevationDeg: 28,
      sunAzimuthDeg: -22,
      groundTint: spec.groundA,
      skyTint: spec.skyTop,
    };
  }

  return {
    mode: "sky",
    exposure,
    envIntensity,
    ...skyParams,
    groundTint: spec.groundA,
    skyTint: spec.id === "range" ? spec.skyTop : spec.skyBot,
  };
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose?.();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) m?.dispose?.();
    } else {
      mat?.dispose?.();
    }
  });
}

/** ساخت صحنهٔ محیط برای پخت یک‌باره با `PMREMGenerator.fromScene` */
export function buildBiomeEnvironmentScene(spec: MapSpec): {
  envScene: THREE.Scene;
  cleanup: () => void;
  config: SkyIblConfig;
} {
  const config = resolveSkyIblConfig(spec);

  if (config.mode === "sky") {
    const envScene = new THREE.Scene();
    const sky = new Sky();
    sky.name = "v14-sky-ibl";
    sky.scale.setScalar(120);
    const u = sky.material.uniforms;
    if (u["turbidity"]) u["turbidity"].value = config.turbidity;
    if (u["rayleigh"]) u["rayleigh"].value = config.rayleigh;
    if (u["mieCoefficient"]) u["mieCoefficient"].value = config.mieCoefficient;
    if (u["mieDirectionalG"]) u["mieDirectionalG"].value = config.mieDirectionalG;
    if (u["showSunDisc"]) u["showSunDisc"].value = 0;

    const phi = THREE.MathUtils.degToRad(90 - config.sunElevationDeg);
    const theta = THREE.MathUtils.degToRad(config.sunAzimuthDeg);
    const sunDir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);
    if (u["sunPosition"]) (u["sunPosition"].value as THREE.Vector3).copy(sunDir);
    envScene.add(sky);

    // نیم‌کرهٔ بازتاب زمین (Ground Bounce) برای نورپردازی سبز/گرم/برفی روی سطوح رو به پایین
    const groundBounce = new THREE.Mesh(
      new THREE.SphereGeometry(90, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: config.groundTint, side: THREE.BackSide }),
    );
    groundBounce.name = "v14-ground-bounce";
    envScene.add(groundBounce);

    return { envScene, config, cleanup: () => disposeObjectSubtree(envScene) };
  }

  // بایوم‌های داخلی/سایبر/مداری: ColorEnvironment + بازتاب استودیویی RoomEnvironment + پانل‌های رنگی بایوم
  const envScene = new ColorEnvironment(new THREE.Color(spec.skyBot));
  envScene.name = "v14-biome-studio-ibl";
  const room = new RoomEnvironment();
  envScene.add(room);
  const accentStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4),
    new THREE.MeshBasicMaterial({ color: spec.accentColor, side: THREE.DoubleSide }),
  );
  accentStrip.position.set(0, 6, -8);
  envScene.add(accentStrip);
  const sunStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 3),
    new THREE.MeshBasicMaterial({ color: spec.sunColor, side: THREE.DoubleSide }),
  );
  sunStrip.position.set(6, 5, 7);
  sunStrip.lookAt(0, 0, 0);
  envScene.add(sunStrip);

  return {
    envScene,
    config,
    cleanup: () => {
      envScene.remove(room);
      room.dispose();
      disposeObjectSubtree(envScene);
    },
  };
}
