/**
 * Layouts Data — تجمیع‌کنندهٔ سبک هر ۸ نقشهٔ بزرگ چندبخشی (`Mega-Arenas` — `FPS v13 Phase 3`)
 * از ۴ ماژول تفکیک‌شده (`layouts-classic-north`، `layouts-classic-south`، `layouts-arenas` و `layouts-nexus`).
 */

import type { MapId } from "./types";
import type { MapLayout } from "./layouts";
import { ARENA_RAW_LAYOUTS, bakeLayout } from "./layouts-arenas";
import { CLASSIC_NORTH_LAYOUTS } from "./layouts-classic-north";
import { CLASSIC_SOUTH_LAYOUTS } from "./layouts-classic-south";
import { NEXUS_RAW_LAYOUT } from "./layouts-nexus";

export const LAYOUTS: Record<MapId, MapLayout> = {
  range: bakeLayout(CLASSIC_NORTH_LAYOUTS.range),
  arch: bakeLayout(CLASSIC_NORTH_LAYOUTS.arch),
  snow: bakeLayout(CLASSIC_SOUTH_LAYOUTS.snow),
  dust: bakeLayout(CLASSIC_SOUTH_LAYOUTS.dust),
  cyber: bakeLayout(CLASSIC_SOUTH_LAYOUTS.cyber),
  orbital: bakeLayout(ARENA_RAW_LAYOUTS.orbital),
  citadel: bakeLayout(ARENA_RAW_LAYOUTS.citadel),
  nexus: bakeLayout(NEXUS_RAW_LAYOUT),
};
