import { useCallback, useEffect, type RefObject } from "react";
import type { EnemyPhase } from "../enemy";
import type { FpsQuestion, MapId, Mode as ModeId, Phase, SceneBridge } from "../types";
import { speakText, stopAdaptiveMusic, syncAdaptiveMusic } from "../audio";
import {
  stopAmbientSpatial,
  syncAmbientSpatial,
  updateAmbientSpatialListener,
} from "../audio-ambient-spatial";
import { prewarmQuestionTextures } from "../scene/targets";

export interface UseFpsAudioTtsParams {
  musicEnabled: boolean;
  phase: Phase;
  paused: boolean;
  combo: number;
  bossShields: number;
  enemyPhase: EnemyPhase;
  mode: ModeId;
  pool: FpsQuestion[];
  qIdx: number;
  mapId?: MapId;
  bridge?: RefObject<SceneBridge>;
}

/**
 * مدیریت موسیقی تطبیقی سنتزویو (WebAudio)، صدای محیطی سه‌بعدی (`audio-ambient-spatial.ts`)،
 * پیش‌گرمایش بافت‌های CanvasTexture سؤال فعلی/بعدی و روخوانی صوتی (TTS).
 */
export function useFpsAudioTts({
  musicEnabled,
  phase,
  paused,
  combo,
  bossShields,
  enemyPhase,
  mode,
  pool,
  qIdx,
  mapId = "range",
  bridge,
}: UseFpsAudioTtsParams) {
  // همگام‌سازی موتور موسیقی سنتزویو تعاملی (با فریز کامل روی paused === true طبق ADR-004)
  useEffect(() => {
    syncAdaptiveMusic({
      enabled: musicEnabled,
      playing: phase === "play",
      paused,
      combo,
      bossActive: bossShields > 0,
      enemyDanger: enemyPhase === "charge" || enemyPhase === "throw",
      ducking: mode === "listening-hunt",
    });
    return () => {
      if (phase !== "play") stopAdaptiveMusic();
    };
  }, [musicEnabled, phase, paused, combo, bossShields, enemyPhase, mode]);

  // همگام‌سازی صدای محیطی فضایی (آبشار/قطار/باد) با نقشه، Pause و Mute بدون ری‌رندر
  useEffect(() => {
    const playing = phase === "play";
    syncAmbientSpatial({ mapId, playing, paused, muted: !musicEnabled });
    if (!playing || paused || !musicEnabled || !bridge) return;
    const id = window.setInterval(() => {
      if (bridge.current) updateAmbientSpatialListener(bridge.current);
    }, 150);
    return () => {
      window.clearInterval(id);
    };
  }, [mapId, phase, paused, musicEnabled, bridge]);

  useEffect(() => {
    return () => {
      stopAdaptiveMusic();
      stopAmbientSpatial();
    };
  }, []);

  // پیش‌گرمایش بافت‌های سؤال فعلی و سؤال بعدی برای حذف مکث فریم در تغییر سؤال
  useEffect(() => {
    if (phase !== "play") return;
    prewarmQuestionTextures(pool[qIdx], mode);
    prewarmQuestionTextures(pool[qIdx + 1], mode);
  }, [phase, pool, qIdx, mode]);

  const speakQuestionIfEligible = useCallback(
    (q: FpsQuestion | undefined) => {
      if (
        q?.speakText &&
        (mode === "listening-hunt" || mode === "word-hunt" || mode === "dialogue-reflex")
      ) {
        setTimeout(() => speakText(q.speakText!), 180);
      }
    },
    [mode],
  );

  return {
    speakQuestionIfEligible,
    onSpeak: speakText,
  };
}
