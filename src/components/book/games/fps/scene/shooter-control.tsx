"use client";

/**
 * shooter-control.tsx — ماژول کنترل دوربین اول‌شخص و کج شدن پویا دوربین (`Dynamic Strafe & Slide Camera Roll` — `Phase 3 FPS v10`)
 */

export { computeDynamicCameraRoll, stepPlayer } from "../physics";
export {
  ResponsiveWatcher,
  ShooterControl,
  type ShooterControlProps,
  type HitHandler,
} from "./input";
