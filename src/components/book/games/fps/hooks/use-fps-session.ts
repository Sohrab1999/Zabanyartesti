import { useCallback, useEffect, useMemo, useRef } from "react";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { bumpPlays, loadBest, saveAttempt, saveBest } from "../../shared";
import { ALL_LESSONS, GAME_KEY, WAVE_SIZE } from "../constants";
import { WEAPONS } from "../weapons";
import { nextQuestionAction } from "../survive";
import { getDailyContracts, updateDailyContractsProgress, type DailyContractProgress } from "../contracts";
import { calcGrade, scopeOf } from "../helpers";
import { buildPool } from "../questions";
import { clearLabelTextureCache } from "../scene/targets";
import { disposeAudioCtx, stopAdaptiveMusic } from "../audio";
import type { FpsLesson, MapId, WeaponId } from "../types";
import {
  resetMutableRefsForPlay,
  resetSceneBridgeForPlay,
  type DifficultyId,
  type ModeId,
  type QualityLevel,
  type SkinId,
} from "./fps-bridge-init";
import { releasePointerLock } from "./use-fps-pointer-lock";
import { useFpsSessionState } from "./use-fps-session-state";
import { useFpsWaveArsenal } from "./use-fps-wave-arsenal";

export interface UseFpsSessionParams {
  lessons: FpsLesson[]; bookId: string; lessonFilter: number; mode: ModeId;
  tapMode: boolean; mapId: MapId; weaponId: WeaponId; skinId: SkinId;
  quality: QualityLevel; difficulty: DifficultyId; survive: boolean;
  gyroEnabled: boolean; dailyProgress: DailyContractProgress | null;
  saveDailyAndMastery: (payload: {
    dailyNext: DailyContractProgress; bonusXp: number; mapId: MapId;
    weaponId: WeaponId; score: number; grade: string;
  }) => void;
}

export function useFpsSession(params: UseFpsSessionParams) {
  const {
    lessons, bookId, lessonFilter, mode, tapMode, mapId, weaponId, skinId,
    quality, difficulty, survive, gyroEnabled, dailyProgress, saveDailyAndMastery,
  } = params;

  const st = useFpsSessionState({ mode, tapMode, mapId, weaponId, skinId, quality, difficulty, gyroEnabled });
  const { bridge, refs, diffPreset, setReloading, setPhase, setPaused, setGoldenActive } = st;
  const arsenal = useFpsWaveArsenal({ st, mode, mapId, weaponId, survive });
  const { loadQuestionIntoScene } = arsenal;

  const currentScope = scopeOf(mode, tapMode);
  const previewPool = useMemo(
    () => buildPool(lessons, lessonFilter, mode, quality, st.challengeCode),
    [lessons, lessonFilter, mode, quality, st.challengeCode],
  );

  const finishGame = useCallback(
    (finalScore: number, finalCorrect: number, finalShots: number, finalBestCombo: number) => {
      if (refs.advanceTimerRef.current) clearTimeout(refs.advanceTimerRef.current);
      if (refs.goldenTimerRef.current) clearTimeout(refs.goldenTimerRef.current);
      if (refs.goldenHideRef.current) clearTimeout(refs.goldenHideRef.current);
      if (refs.reloadTimerRef.current) clearTimeout(refs.reloadTimerRef.current);
      refs.reloadTimerRef.current = null;
      refs.reloadingRef.current = false;
      st.setReloading(false);
      Object.assign(bridge.current, {
        reloadAnim: 0, golden: null, bossActive: false, bossShields: 0, activePickup: null, jammerActive: false,
      });
      st.setBossShields(0); st.setPerkDraft(null); setGoldenActive(false);
      stopAdaptiveMusic();
      clearLabelTextureCache();
      releasePointerLock();
      st.setDoneStats({
        headshots: refs.headshotsCountRef.current, cagesShot: refs.cagesShotRef.current,
        jammersShot: refs.jammersShotRef.current, redemptionCleared: refs.redemptionFixedCountRef.current,
        airborneHits: refs.airborneHitsRef.current,
      });
      st.setPhase("done");
      st.setPaused(false);
      const total = Math.max(1, finalShots);
      const acc = Math.round((finalCorrect / total) * 100);
      const gradeObj = calcGrade(acc, finalBestCombo);

      const { next: dailyNext, bonusXp } = updateDailyContractsProgress(dailyProgress, getDailyContracts(), {
        sniperCorrect: refs.sniperCorrectRef.current, bestCombo: finalBestCombo,
        bossDefeated: refs.bossDefeatedRef.current, redemptionFixed: refs.redemptionFixedCountRef.current,
        wavesCleared: Math.floor(finalCorrect / WAVE_SIZE), airborneHits: refs.airborneHitsRef.current,
      });
      saveDailyAndMastery({
        dailyNext, bonusXp: bonusXp + Math.round(finalScore * 0.2), mapId, weaponId, score: finalScore, grade: gradeObj.letter,
      });

      touchStreak();
      recordStudySession();
      bumpPlays(bookId, GAME_KEY);
      const prevBest = loadBest<{ score: number }>(bookId, GAME_KEY, currentScope);
      if (!prevBest || finalScore > prevBest.score) {
        saveBest(bookId, GAME_KEY, currentScope, { score: finalScore });
      }
      saveAttempt(bookId, GAME_KEY, {
        lesson: lessonFilter === ALL_LESSONS ? 0 : lessonFilter,
        total, correct: finalCorrect, duration: Math.max(5, total * 4),
        detail: {
          scope: currentScope, level: lessonFilter === ALL_LESSONS ? "all" : `lesson-${lessonFilter}`,
          score: finalScore, accuracy: acc, map: mapId, weapon: weaponId, quality,
        },
      });
    },
    [bridge, refs, currentScope, lessonFilter, bookId, dailyProgress, saveDailyAndMastery, mapId, weaponId, quality, st],
  );

  const startGame = useCallback(() => {
    const built = buildPool(lessons, lessonFilter, mode, quality, st.challengeCode);
    if (built.length === 0) return;
    clearLabelTextureCache();
    const wSpec = WEAPONS[weaponId] ?? WEAPONS.rifle;
    resetMutableRefsForPlay(refs, diffPreset.hearts, wSpec.magSize);
    resetSceneBridgeForPlay(bridge.current);
    st.setPool(built); st.setQIdx(0); st.setAmmo(wSpec.magSize); st.setReloading(false);
    st.setScore(0); st.setCombo(0); st.setBestCombo(0); st.setHearts(diffPreset.hearts);
    st.setCorrectCount(0); st.setShotsCount(0); st.setWrongList([]); st.setPraise("");
    st.setWave(1); st.setWaveBanner(null); st.setGoldenToast(null); setGoldenActive(false);
    st.setAegisHud(false); st.setChronoHud(false); st.setCryoHud(false);
    st.setOwnedPerks([]); st.setPerkDraft(null); st.setEmpCharges(2); st.setPaused(false);
    st.setScoping(false); st.setChainStep(0); st.setSpellStep(0);
    st.setEnemyPhase("off"); st.setCageEtaHud(0); st.setInCover(false);
    st.setPhase("play");
    loadQuestionIntoScene(built[0], 0, built.length);
  }, [lessons, lessonFilter, mode, quality, loadQuestionIntoScene, diffPreset.hearts, weaponId, bridge, refs, st]);

  const advanceOrEnd = useCallback(
    (nextIdx: number, nextHearts: number) => {
      if (nextHearts <= 0) {
        finishGame(refs.scoreRef.current, refs.correctRef.current, refs.shotsRef.current, refs.bestComboRef.current);
        return;
      }
      if (!survive && nextIdx >= st.pool.length && !refs.redemptionEnteredRef.current && refs.missedQueueRef.current.length > 0) {
        refs.redemptionEnteredRef.current = true;
        const redemptionPool = refs.missedQueueRef.current.splice(0, 3).map((mq) => ({ ...mq, isRedemption: true }));
        st.setPool((prev) => {
          const combined = [...prev, ...redemptionPool];
          st.setQIdx(nextIdx);
          loadQuestionIntoScene(combined[nextIdx], nextIdx, combined.length);
          return combined;
        });
        return;
      }
      const act = nextQuestionAction(nextIdx, st.pool.length, nextHearts, survive, () =>
        buildPool(lessons, lessonFilter, mode, quality, st.challengeCode),
      );
      if (act.kind === "end") {
        finishGame(refs.scoreRef.current, refs.correctRef.current, refs.shotsRef.current, refs.bestComboRef.current);
        return;
      }
      if (act.kind === "refill") {
        st.setPool(act.pool);
        st.setQIdx(act.idx);
        loadQuestionIntoScene(act.pool[act.idx], act.idx, act.pool.length);
        return;
      }
      st.setQIdx(act.idx);
      loadQuestionIntoScene(st.pool[act.idx], act.idx, st.pool.length);
    },
    [survive, lessons, lessonFilter, mode, quality, finishGame, loadQuestionIntoScene, refs, st],
  );

  const exitToSetup = useCallback(() => {
    [refs.advanceTimerRef, refs.goldenTimerRef, refs.goldenHideRef, refs.reloadTimerRef].forEach((r) => r.current && clearTimeout(r.current));
    refs.reloadTimerRef.current = null;
    refs.reloadingRef.current = false;
    setReloading(false);
    bridge.current.reloadAnim = 0;
    stopAdaptiveMusic();
    disposeAudioCtx();
    clearLabelTextureCache();
    releasePointerLock();
    setGoldenActive(false);
    setPhase("setup");
    setPaused(false);
  }, [bridge, refs, setReloading, setPhase, setPaused, setGoldenActive]);

  const prevBookIdRef = useRef(bookId);
  useEffect(() => {
    if (prevBookIdRef.current !== bookId) {
      prevBookIdRef.current = bookId;
      exitToSetup();
    }
  }, [bookId, exitToSetup]);

  useEffect(() => () => {
    [refs.advanceTimerRef, refs.goldenTimerRef, refs.goldenHideRef, refs.reloadTimerRef].forEach((r) => r.current && clearTimeout(r.current));
    stopAdaptiveMusic();
    disposeAudioCtx();
  }, [refs]);

  return { ...st, ...arsenal, currentScope, previewPool, finishGame, startGame, advanceOrEnd, exitToSetup };
}

export type FpsSessionController = ReturnType<typeof useFpsSession>;
