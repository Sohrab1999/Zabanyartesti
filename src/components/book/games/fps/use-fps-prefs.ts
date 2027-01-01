"use client";

/**
 * useFpsPrefs — هوک React برای مدیریت state + ماندگاری ۱۱+ تنظیم کاربر شوتر (نسل ۵).
 */

import { useCallback, useEffect, useState } from "react";
import { ALL_LESSONS, type Difficulty, type Quality } from "./constants";
import type { DailyContractProgress } from "./contracts";
import {
  DEFAULT_PREFS,
  mergeMasteryRecord,
  PREF_KEYS,
  readPrefs,
  writePref,
  type FpsPrefsSnapshot,
  type GraphicsProfile,
} from "./prefs";
import type { MapId, Mode, WeaponId, WeaponSkinId } from "./types";

export function resolveFpsLesson(lessonFilter: number, lessonNumbers: readonly number[]): number {
  if (lessonFilter === ALL_LESSONS) return ALL_LESSONS;
  return lessonNumbers.includes(lessonFilter) ? lessonFilter : ALL_LESSONS;
}

export interface FpsPrefsApi extends FpsPrefsSnapshot {
  saveLesson: (n: number) => void;
  saveMode: (m: Mode) => void;
  saveTap: (t: boolean) => void;
  saveMap: (m: MapId) => void;
  saveWeapon: (w: WeaponId) => void;
  saveSkin: (s: WeaponSkinId) => void;
  saveSens: (v: number) => void;
  saveFov: (v: number) => void;
  saveQuality: (q: Quality) => void;
  saveDifficulty: (d: Difficulty) => void;
  saveSurvive: (on: boolean) => void;
  saveMusic: (on: boolean) => void;
  saveGyro: (on: boolean) => void;
  saveGraphicsProfile: (p: GraphicsProfile) => void;
  saveBloomEnabled: (on: boolean) => void;
  saveGodRaysEnabled: (on: boolean) => void;
  saveDailyAndMastery: (opts: {
    dailyNext: DailyContractProgress;
    bonusXp: number;
    mapId: MapId;
    weaponId: WeaponId;
    score: number;
    grade: string;
  }) => void;
}

export function useFpsPrefs(lessonNumbers: readonly number[]): FpsPrefsApi {
  const [snap, setSnap] = useState<FpsPrefsSnapshot>(DEFAULT_PREFS);
  const validLessonFilter = resolveFpsLesson(snap.lessonFilter, lessonNumbers);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSnap(readPrefs(lessonNumbers));
  }, [lessonNumbers]);

  const saveLesson = useCallback((n: number) => {
    setSnap((s) => ({ ...s, lessonFilter: n }));
    writePref(PREF_KEYS.lesson, String(n));
  }, []);

  const saveMode = useCallback((m: Mode) => {
    setSnap((s) => ({ ...s, mode: m }));
    writePref(PREF_KEYS.mode, m);
  }, []);

  const saveTap = useCallback((t: boolean) => {
    setSnap((s) => ({ ...s, tapMode: t }));
    writePref(PREF_KEYS.tap, t ? "1" : "0");
  }, []);

  const saveMap = useCallback((m: MapId) => {
    setSnap((s) => ({ ...s, mapId: m }));
    writePref(PREF_KEYS.map, m);
  }, []);

  const saveWeapon = useCallback((w: WeaponId) => {
    setSnap((s) => ({ ...s, weaponId: w }));
    writePref(PREF_KEYS.weapon, w);
  }, []);

  const saveSkin = useCallback((skinId: WeaponSkinId) => {
    setSnap((s) => ({ ...s, skinId }));
    writePref(PREF_KEYS.skin, skinId);
  }, []);

  const saveSens = useCallback((v: number) => {
    const r = Math.round(v * 100) / 100;
    setSnap((s) => ({ ...s, sens: r }));
    writePref(PREF_KEYS.sens, String(r));
  }, []);

  const saveFov = useCallback((v: number) => {
    const r = Math.round(v);
    setSnap((s) => ({ ...s, fov: r }));
    writePref(PREF_KEYS.fov, String(r));
  }, []);

  const saveQuality = useCallback((q: Quality) => {
    setSnap((s) => ({ ...s, quality: q }));
    writePref(PREF_KEYS.quality, q);
  }, []);

  const saveDifficulty = useCallback((d: Difficulty) => {
    setSnap((s) => ({ ...s, difficulty: d }));
    writePref(PREF_KEYS.difficulty, d);
  }, []);

  const saveSurvive = useCallback((on: boolean) => {
    setSnap((s) => ({ ...s, survive: on }));
    writePref(PREF_KEYS.survive, on ? "1" : "0");
  }, []);

  const saveMusic = useCallback((on: boolean) => {
    setSnap((s) => ({ ...s, musicEnabled: on }));
    writePref(PREF_KEYS.music, on ? "1" : "0");
  }, []);

  const saveGyro = useCallback((on: boolean) => {
    setSnap((s) => ({ ...s, gyroEnabled: on }));
    writePref(PREF_KEYS.gyro, on ? "1" : "0");
  }, []);
  const saveGraphicsProfile = useCallback((p: GraphicsProfile) => {
    setSnap((s) => ({ ...s, graphicsProfile: p }));
    writePref(PREF_KEYS.graphicsProfile, p);
  }, []);
  const saveBloomEnabled = useCallback((on: boolean) => {
    setSnap((s) => ({ ...s, bloomEnabled: on }));
    writePref(PREF_KEYS.bloomEnabled, on ? "1" : "0");
  }, []);
  const saveGodRaysEnabled = useCallback((on: boolean) => {
    setSnap((s) => ({ ...s, godRaysEnabled: on }));
    writePref(PREF_KEYS.godRaysEnabled, on ? "1" : "0");
  }, []);

  const saveDailyAndMastery = useCallback(
    (opts: {
      dailyNext: DailyContractProgress;
      bonusXp: number;
      mapId: MapId;
      weaponId: WeaponId;
      score: number;
      grade: string;
    }) => {
      setSnap((s) => {
        const nextXp = s.tacticalXp + Math.max(0, opts.bonusXp);
        const nextMapRecs = {
          ...s.mapRecords,
          [opts.mapId]: mergeMasteryRecord(s.mapRecords[opts.mapId], opts.score, opts.grade),
        };
        const nextWeaponRecs = {
          ...s.weaponRecords,
          [opts.weaponId]: mergeMasteryRecord(s.weaponRecords[opts.weaponId], opts.score, opts.grade),
        };
        writePref(PREF_KEYS.dailyContracts, JSON.stringify(opts.dailyNext));
        writePref(PREF_KEYS.tacticalXp, String(nextXp));
        writePref(PREF_KEYS.mapRecords, JSON.stringify(nextMapRecs));
        writePref(PREF_KEYS.weaponRecords, JSON.stringify(nextWeaponRecs));
        return {
          ...s,
          dailyProgress: opts.dailyNext,
          tacticalXp: nextXp,
          mapRecords: nextMapRecs,
          weaponRecords: nextWeaponRecs,
        };
      });
    },
    [],
  );

  return {
    ...snap,
    lessonFilter: validLessonFilter,
    saveLesson, saveMode, saveTap, saveMap, saveWeapon, saveSkin, saveSens, saveFov,
    saveQuality, saveDifficulty, saveSurvive, saveMusic, saveGyro,
    saveGraphicsProfile, saveBloomEnabled, saveGodRaysEnabled, saveDailyAndMastery,
  };
}
