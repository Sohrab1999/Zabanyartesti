/**
 * pbr-textures.ts — Barrel سازگار بافت‌های رویه‌ای PBR (`FPS v15 Phase 0`):
 * ماژول‌های `pbr-ground-textures.ts` و `pbr-props-textures.ts` را بازنشر می‌کند
 * و تابع متمرکز `disposeCachedPbrTextures()` را برای جلوگیری از نشت حافظهٔ GPU ارائه می‌دهد.
 */

import { disposeGroundPbrTextures } from "./pbr-ground-textures";
import { disposePropsPbrTextures } from "./pbr-props-textures";

export { detectSoftwareWebGL } from "./pbr-noise";
export {
  buildGroundPbrTextures,
  disposeGroundPbrTextures,
  type PbrSurfaceBundle,
} from "./pbr-ground-textures";
export {
  buildCratePbrTextures,
  buildHazardStripeTexture,
  buildWallPbrTextures,
  disposePropsPbrTextures,
} from "./pbr-props-textures";

/** آزادسازی کامل کش تمام بافت‌های رویه‌ای زمین، دیوار، جعبه و نوار هشدار */
export function disposeCachedPbrTextures(): number {
  return disposeGroundPbrTextures() + disposePropsPbrTextures();
}
