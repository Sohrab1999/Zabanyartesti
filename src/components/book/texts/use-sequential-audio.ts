"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { cleanSpeechText } from "@/lib/word-clean";

export type SequentialAudioStatus = "idle" | "playing" | "paused" | "waiting-for-user";

export interface SequentialAudioOptions {
  shouldPauseForUserTurn?: (index: number) => boolean;
  onStartPlayback?: () => void;
}

export interface SequentialAudioController {
  status: SequentialAudioStatus;
  activeIndex: number | null;
  isPlaying: boolean;
  isPaused: boolean;
  isWaitingForUser: boolean;
  isActive: boolean;
  toggleAll: () => void;
  playFrom: (index: number) => void;
  playPrev: () => void;
  playNext: () => void;
  pause: () => void;
  resume: () => void;
  repeatCurrent: () => void;
  advanceUserTurn: () => void;
  stop: () => void;
}

interface InternalAudioState {
  scope: string;
  index: number | null;
  status: SequentialAudioStatus;
}

export function useSequentialAudio(
  items: readonly string[],
  scopeId: string,
  options?: SequentialAudioOptions,
): SequentialAudioController {
  const [state, setState] = useState<InternalAudioState>({ scope: scopeId, index: null, status: "idle" });
  const { speed } = useVoiceSpeed();
  const runIdRef = useRef(0);
  const pausedIndexRef = useRef<number | null>(null);
  const itemsRef = useRef(items);
  const speedRef = useRef(speed);
  const pauseCheckRef = useRef(options?.shouldPauseForUserTurn);
  const onStartRef = useRef(options?.onStartPlayback);

  useEffect(() => {
    itemsRef.current = items;
    speedRef.current = speed;
    pauseCheckRef.current = options?.shouldPauseForUserTurn;
    onStartRef.current = options?.onStartPlayback;
  }, [items, speed, options?.shouldPauseForUserTurn, options?.onStartPlayback]);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    pausedIndexRef.current = null;
    stopSpeaking();
    setState({ scope: scopeId, index: null, status: "idle" });
  }, [scopeId]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      pausedIndexRef.current = null;
      stopSpeaking();
    };
  }, [scopeId]);

  const playStep = useCallback(
    function step(idx: number, runId: number, forceSpeakOnce = false) {
      const list = itemsRef.current;
      if (runId !== runIdRef.current || idx < 0 || idx >= list.length) {
        if (runId === runIdRef.current) {
          pausedIndexRef.current = null;
          setState({ scope: scopeId, index: null, status: "idle" });
        }
        return;
      }
      if (!forceSpeakOnce && pauseCheckRef.current?.(idx)) {
        pausedIndexRef.current = idx;
        stopSpeaking();
        setState({ scope: scopeId, index: idx, status: "waiting-for-user" });
        return;
      }
      pausedIndexRef.current = idx;
      setState({ scope: scopeId, index: idx, status: "playing" });
      const target = cleanSpeechText(list[idx] ?? "");
      if (!target) {
        step(idx + 1, runId);
        return;
      }
      void speak(target, {
        speed: speedRef.current,
        onEnd: () => {
          if (runId !== runIdRef.current) return;
          if (forceSpeakOnce && pauseCheckRef.current?.(idx)) {
            setState({ scope: scopeId, index: idx, status: "waiting-for-user" });
            return;
          }
          if (idx + 1 < itemsRef.current.length) step(idx + 1, runId);
          else {
            pausedIndexRef.current = null;
            setState({ scope: scopeId, index: null, status: "idle" });
          }
        },
      });
    },
    [scopeId],
  );

  const playFrom = useCallback((index: number) => {
    onStartRef.current?.();
    runIdRef.current += 1;
    playStep(index, runIdRef.current);
  }, [playStep]);

  const isSameScope = state.scope === scopeId;
  const status: SequentialAudioStatus = isSameScope ? state.status : "idle";
  const activeIndex = isSameScope && status !== "idle" ? state.index : null;

  const pause = useCallback(() => {
    if (activeIndex === null) return;
    runIdRef.current += 1;
    pausedIndexRef.current = activeIndex;
    stopSpeaking();
    setState({ scope: scopeId, index: activeIndex, status: "paused" });
  }, [activeIndex, scopeId]);

  const resume = useCallback(() => {
    const targetIdx = pausedIndexRef.current ?? activeIndex ?? 0;
    onStartRef.current?.();
    runIdRef.current += 1;
    playStep(targetIdx, runIdRef.current);
  }, [activeIndex, playStep]);

  const repeatCurrent = useCallback(() => {
    const targetIdx = activeIndex ?? pausedIndexRef.current;
    if (targetIdx === null) return;
    onStartRef.current?.();
    runIdRef.current += 1;
    playStep(targetIdx, runIdRef.current, true);
  }, [activeIndex, playStep]);

  const playPrev = useCallback(() => {
    const current = activeIndex ?? pausedIndexRef.current ?? 0;
    if (current <= 0) return;
    playFrom(current - 1);
  }, [activeIndex, playFrom]);

  const playNext = useCallback(() => {
    const current = activeIndex ?? pausedIndexRef.current ?? -1;
    if (current + 1 >= itemsRef.current.length) return;
    playFrom(current + 1);
  }, [activeIndex, playFrom]);

  const advanceUserTurn = useCallback(() => {
    const current = activeIndex ?? pausedIndexRef.current;
    if (current === null) return;
    if (current + 1 >= itemsRef.current.length) {
      stop();
      return;
    }
    playFrom(current + 1);
  }, [activeIndex, playFrom, stop]);

  const toggleAll = useCallback(() => {
    if (status === "playing") pause();
    else if (status === "paused") resume();
    else if (status === "waiting-for-user") advanceUserTurn();
    else playFrom(0);
  }, [status, pause, resume, advanceUserTurn, playFrom]);

  return {
    status, activeIndex, isPlaying: status === "playing", isPaused: status === "paused",
    isWaitingForUser: status === "waiting-for-user", isActive: status !== "idle",
    toggleAll, playFrom, playPrev, playNext, pause, resume, repeatCurrent, advanceUserTurn, stop,
  };
}
