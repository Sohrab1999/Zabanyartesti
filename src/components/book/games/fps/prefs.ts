"use client";

/**
 * prefs — توابع خواندن و بارگذاری تنظیمات کاربر شوتر از localStorage
 */

import {
  ALL_LESSONS,
  DIFFICULTIES,
  FOV_MAX,
  FOV_MIN,
  SENS_MAX,
  SENS_MIN,
  type Difficulty,
} from "./constants";
import { getTodayDateKey, type DailyContractProgress } from "./contracts";
import type { MapId, Mode, WeaponId, WeaponSkinId } from "./types";
import {
  browserStorage,
  DEFAULT_PREFS,
  FpsPrefsSnapshot,
  MasteryRecord,
  PREF_KEYS,
  PrefStorage,
  VALID_GRAPHICS_PROFILES,
  VALID_MAPS,
  VALID_MODES,
  VALID_SKINS,
  VALID_WEAPONS,
  type GraphicsProfile,
} from "./prefs-storage";

export {
  DEFAULT_PREFS,
  mergeMasteryRecord,
  PREF_KEYS,
  writePref,
} from "./prefs-storage";
export type {
  FpsPrefsSnapshot,
  GraphicsProfile,
  MasteryRecord,
  PrefStorage,
} from "./prefs-storage";

export function readPrefs(
  lessonNumbers: readonly number[],
  store: PrefStorage | null = browserStorage(),
): FpsPrefsSnapshot {
  const out: FpsPrefsSnapshot = {
    ...DEFAULT_PREFS,
    dailyProgress: { dateKey: getTodayDateKey(), values: {}, completedIds: [] },
    mapRecords: {},
    weaponRecords: {},
  };
  if (!store) return out;
  try {
    const savedL = store.getItem(PREF_KEYS.lesson);
    if (savedL !== null) {
      const n = Number(savedL);
      if (n === ALL_LESSONS || lessonNumbers.includes(n)) out.lessonFilter = n;
    }
    const savedM = store.getItem(PREF_KEYS.mode) as Mode | null;
    if (savedM && VALID_MODES.includes(savedM)) out.mode = savedM;

    const savedT = store.getItem(PREF_KEYS.tap);
    if (savedT === "1" || savedT === "0") out.tapMode = savedT === "1";

    const savedMap = store.getItem(PREF_KEYS.map) as MapId | null;
    if (savedMap && VALID_MAPS.includes(savedMap)) out.mapId = savedMap;

    const savedW = store.getItem(PREF_KEYS.weapon) as WeaponId | null;
    if (savedW && VALID_WEAPONS.includes(savedW)) out.weaponId = savedW;

    const savedSkin = store.getItem(PREF_KEYS.skin) as WeaponSkinId | null;
    if (savedSkin && VALID_SKINS.includes(savedSkin)) out.skinId = savedSkin;

    const savedS = store.getItem(PREF_KEYS.sens);
    if (savedS !== null) {
      const v = Number(savedS);
      if (!Number.isNaN(v) && v >= SENS_MIN && v <= SENS_MAX) out.sens = v;
    }
    const savedF = store.getItem(PREF_KEYS.fov);
    if (savedF !== null) {
      const v = Number(savedF);
      if (!Number.isNaN(v) && v >= FOV_MIN && v <= FOV_MAX) out.fov = v;
    }
    const savedQ = store.getItem(PREF_KEYS.quality);
    if (savedQ === "low" || savedQ === "high") out.quality = savedQ;

    const savedD = store.getItem(PREF_KEYS.difficulty) as Difficulty | null;
    if (savedD && DIFFICULTIES.includes(savedD)) out.difficulty = savedD;

    const savedSurv = store.getItem(PREF_KEYS.survive);
    if (savedSurv === "1" || savedSurv === "0") out.survive = savedSurv === "1";

    const savedMusic = store.getItem(PREF_KEYS.music);
    if (savedMusic === "1" || savedMusic === "0") out.musicEnabled = savedMusic === "1";

    const savedGyro = store.getItem(PREF_KEYS.gyro);
    if (savedGyro === "1" || savedGyro === "0") out.gyroEnabled = savedGyro === "1";

    const savedProfile = store.getItem(PREF_KEYS.graphicsProfile) as GraphicsProfile | null;
    if (savedProfile && VALID_GRAPHICS_PROFILES.includes(savedProfile)) out.graphicsProfile = savedProfile;

    const savedBloom = store.getItem(PREF_KEYS.bloomEnabled);
    if (savedBloom === "1" || savedBloom === "0") out.bloomEnabled = savedBloom === "1";

    const savedRays = store.getItem(PREF_KEYS.godRaysEnabled);
    if (savedRays === "1" || savedRays === "0") out.godRaysEnabled = savedRays === "1";

    const savedXp = store.getItem(PREF_KEYS.tacticalXp);
    if (savedXp !== null) {
      const n = Number(savedXp);
      if (Number.isFinite(n) && n >= 0) out.tacticalXp = Math.floor(n);
    }

    const savedDaily = store.getItem(PREF_KEYS.dailyContracts);
    if (savedDaily) {
      const parsed = JSON.parse(savedDaily) as DailyContractProgress;
      const today = getTodayDateKey();
      if (parsed && parsed.dateKey === today && typeof parsed.values === "object") {
        out.dailyProgress = {
          dateKey: today,
          values: parsed.values ?? {},
          completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        };
      }
    }

    const savedMapRec = store.getItem(PREF_KEYS.mapRecords);
    if (savedMapRec) {
      const parsed = JSON.parse(savedMapRec) as Partial<Record<MapId, MasteryRecord>>;
      if (parsed && typeof parsed === "object") out.mapRecords = parsed;
    }

    const savedWeaponRec = store.getItem(PREF_KEYS.weaponRecords);
    if (savedWeaponRec) {
      const parsed = JSON.parse(savedWeaponRec) as Partial<Record<WeaponId, MasteryRecord>>;
      if (parsed && typeof parsed === "object") out.weaponRecords = parsed;
    }
  } catch {
    // نادیده بگیر
  }
  return out;
}
