"use client";

/**
 * use-memory-power-hand.ts — هوک اختصاصی مدیریت دست کارت‌های قدرت، انرژی تاکتیکی (`⚡`)،
 * افشای موقت ردیف (`eagle-eye`)، هایلایت جفت (`synapse-link`)، انجماد زمان (`chrono-freeze`) و سپر کمبو.
 * تفکیک‌شده از `use-memory-game.ts` برای رعایت سقف حجم فایل (≤ ۱۵۰ خط).
 */

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { toast } from "sonner";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { buzz } from "../kit/haptics";
import { playSound } from "../kit/sound-engine";
import type { CardItem, Phase } from "./engine";
import {
  createInitialPowerState,
  drawPowerCardsWithReshuffle,
  MAX_HAND_SIZE,
  playPowerCardAtomic,
  type PowerZonesState,
} from "./power-cards";

export interface UseMemoryPowerHandParams {
  phase: Phase;
  paused: boolean;
  cards: readonly CardItem[];
  matchedIds: ReadonlySet<number>;
  frozenUntilRef: MutableRefObject<number>;
  setMoves: (updater: (prev: number) => number) => void;
  setLiveMsg: (msg: string) => void;
}

export function useMemoryPowerHand({
  phase,
  paused,
  cards,
  matchedIds,
  frozenUntilRef,
  setMoves,
  setLiveMsg,
}: UseMemoryPowerHandParams) {
  const [zones, setZones] = useState<PowerZonesState>(() => createInitialPowerState());
  const [peekedIds, setPeekedIds] = useState<number[]>([]);
  const [hintPairIds, setHintPairIds] = useState<number[]>([]);
  const [freezeSecsLeft, setFreezeSecsLeft] = useState(0);
  const [comboShield, setComboShield] = useState(0);
  const comboShieldRef = useRef(0);
  const peekTimeoutRef = useRef<number | null>(null);
  const hintTimeoutRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (peekTimeoutRef.current !== null) {
      window.clearTimeout(peekTimeoutRef.current);
      peekTimeoutRef.current = null;
    }
    if (hintTimeoutRef.current !== null) {
      window.clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = null;
    }
  }, []);

  const resetPowerHand = useCallback(() => {
    clearTimers();
    frozenUntilRef.current = 0;
    comboShieldRef.current = 0;
    setZones(createInitialPowerState());
    setPeekedIds([]);
    setHintPairIds([]);
    setFreezeSecsLeft(0);
    setComboShield(0);
  }, [clearTimers, frozenUntilRef]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((frozenUntilRef.current - Date.now()) / 1000));
      setFreezeSecsLeft(rem);
    }, 300);
    return () => window.clearInterval(id);
  }, [phase, paused, frozenUntilRef]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const onMatchGainEnergy = useCallback((comboStreak: number) => {
    const gain = comboStreak >= 2 ? 2 : 1;
    setZones((prev) => {
      const nextEnergy = Math.min(prev.maxEnergy, prev.energy + gain);
      const next = { ...prev, energy: nextEnergy };
      if (comboStreak >= 2 && next.hand.length < MAX_HAND_SIZE) {
        return drawPowerCardsWithReshuffle(next, 1);
      }
      return next;
    });
  }, []);

  const consumeComboShield = useCallback((): boolean => {
    if (comboShieldRef.current <= 0) return false;
    comboShieldRef.current -= 1;
    setComboShield(comboShieldRef.current);
    return true;
  }, []);

  const playCardAt = useCallback(
    (handIndex: number) => {
      if (phase !== "playing" || paused) return;
      const out = playPowerCardAtomic(zones, handIndex, cards, matchedIds);
      if (!out.ok || !out.resolution || !out.spec) {
        toast.info(out.reasonFa);
        return;
      }
      const { resolution, spec } = out;
      setZones(out.state);
      playSound("win");
      buzz("success");
      globalFeedbackBus.emit({ kind: "on_combo", tier: "medium", flashTone: "amber" });
      setLiveMsg(out.reasonFa);
      toast.success(out.reasonFa);

      if (resolution.peekedCardIds.length > 0) {
        if (peekTimeoutRef.current !== null) window.clearTimeout(peekTimeoutRef.current);
        setPeekedIds(resolution.peekedCardIds);
        peekTimeoutRef.current = window.setTimeout(() => setPeekedIds([]), resolution.peekDurationMs);
      }
      if (resolution.hintPairCardIds.length > 0) {
        if (hintTimeoutRef.current !== null) window.clearTimeout(hintTimeoutRef.current);
        setHintPairIds(resolution.hintPairCardIds);
        hintTimeoutRef.current = window.setTimeout(() => setHintPairIds([]), resolution.hintDurationMs);
      }
      if (resolution.freezeSecondsDelta > 0) {
        const base = Math.max(Date.now(), frozenUntilRef.current);
        frozenUntilRef.current = base + resolution.freezeSecondsDelta * 1000;
        setFreezeSecsLeft(Math.ceil((frozenUntilRef.current - Date.now()) / 1000));
      }
      if (resolution.comboShieldDelta > 0) {
        comboShieldRef.current += resolution.comboShieldDelta;
        setComboShield(comboShieldRef.current);
      }
      if (resolution.movesRefundDelta > 0) {
        setMoves((m) => Math.max(0, m - resolution.movesRefundDelta));
      }
      if (spec.id === "double-recall" && out.state.hand.length > 0) {
        setLiveMsg(`${out.reasonFa} — ۱ حرکت کسر شد و کارت جدید کشیده شد!`);
      }
    },
    [phase, paused, zones, cards, matchedIds, frozenUntilRef, setMoves, setLiveMsg],
  );

  return {
    zones,
    peekedIds,
    hintPairIds,
    freezeSecsLeft,
    comboShield,
    resetPowerHand,
    onMatchGainEnergy,
    consumeComboShield,
    playCardAt,
  };
}
