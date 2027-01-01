"use client";

/**
 * scene/index.tsx — درگاه یکپارچهٔ صحنهٔ سه‌بعدی WebGL شوتر اول‌شخص (`ArenaScene` + `CombatVfx` — `Phase 3 FPS v10`)
 */

export { ArenaScene, ResponsiveWatcher, ShooterControl, type HitHandler } from "./input";
export { CombatVfx, COMBAT_VFX_GEOMETRIES } from "./combat-vfx";
export { WeaponRig, BulletTracer } from "./viewmodel";
