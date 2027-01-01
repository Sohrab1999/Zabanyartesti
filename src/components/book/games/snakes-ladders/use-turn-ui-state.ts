"use client";
/**
 * استیت‌های نمایشی نوبت و پایان دور در بازی «مار و پله واژگانی».
 * تفکیک‌شده از `use-snakes-game.ts` برای رعایت سقف حجم فایل و جداسازی لایهٔ UI از منطق نوبت.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { DailySeededRecord } from "./daily-challenge";
import { STEP_MS, type DiceChoiceMode, type Journey, type TurnHandoffInfo } from "./types";

export interface WrongFeedbackState {
  key: number;
  explanation: string | null;
  delayMs: number;
  nextTurn: number;
}

export interface MatchResultState {
  winner: number | null;
  isRecord: boolean;
  xpGained: number;
  finalSecs: number;
  journey: Journey;
  dailyRecord: DailySeededRecord | null;
  isNewDailyRecord: boolean;
}

export const EMPTY_MATCH_RESULT: MatchResultState = {
  winner: null,
  isRecord: false,
  xpGained: 0,
  finalSecs: 0,
  journey: { up: 0, down: 0 },
  dailyRecord: null,
  isNewDailyRecord: false,
};

export function useTurnUiState() {
  const [reveal, setReveal] = useState<{ picked: number; ok: boolean; byBot: boolean } | null>(null);
  const [wrongFeedback, setWrongFeedback] = useState<WrongFeedbackState | null>(null);
  const [turnHandoff, setTurnHandoff] = useState<TurnHandoffInfo>({
    key: 0,
    playerIndex: 0,
    isBonusTurn: false,
  });
  const [diceFace, setDiceFace] = useState<number | null>(null);
  const [dicePop, setDicePop] = useState(0);
  const [diceMode, setDiceMode] = useState<DiceChoiceMode>("standard");
  const [awaitingDiceChoice, setAwaitingDiceChoice] = useState(false);
  const [diceChoiceCountdownMs, setDiceChoiceCountdownMs] = useState<number | null>(null);
  const [diceChoiceKey, setDiceChoiceKey] = useState(0);
  const [botDecisionReason, setBotDecisionReason] = useState<string | null>(null);
  const [liveMsg, setLiveMsg] = useState("");
  const [pulse, setPulse] = useState<{ cells: number[]; kind: "snake" | "ladder" } | null>(null);
  const [slideMs, setSlideMs] = useState(STEP_MS);
  const [exitAsk, setExitAsk] = useState(false);
  const [result, setResult] = useState<MatchResultState>(EMPTY_MATCH_RESULT);

  const wrongFeedbackRef = useRef<WrongFeedbackState | null>(null);
  useEffect(() => {
    wrongFeedbackRef.current = wrongFeedback;
  }, [wrongFeedback]);

  const resetForNewTurn = useCallback((playerIndex: number, isBonusTurn: boolean) => {
    setReveal(null);
    setWrongFeedback(null);
    setDiceFace(null);
    setDiceMode("standard");
    setAwaitingDiceChoice(false);
    setDiceChoiceCountdownMs(null);
    setBotDecisionReason(null);
    setTurnHandoff((prev) => ({ key: prev.key + 1, playerIndex, isBonusTurn }));
  }, []);

  const resetForMatchInit = useCallback((initSecs: number) => {
    setSlideMs(STEP_MS);
    setPulse(null);
    setReveal(null);
    setWrongFeedback(null);
    setDiceFace(null);
    setDicePop(0);
    setDiceMode("standard");
    setAwaitingDiceChoice(false);
    setDiceChoiceCountdownMs(null);
    setBotDecisionReason(null);
    setLiveMsg("");
    setResult({ ...EMPTY_MATCH_RESULT, finalSecs: initSecs });
    setExitAsk(false);
  }, []);

  const cancelPreselectedDice = useCallback(() => {
    setDiceMode("standard");
    setLiveMsg("پیش‌انتخاب تاس طلایی لغو شد — تاس عادی فعال است");
  }, []);

  return {
    reveal, setReveal,
    wrongFeedback, setWrongFeedback, wrongFeedbackRef,
    turnHandoff,
    diceFace, setDiceFace,
    dicePop, setDicePop,
    diceMode, setDiceMode,
    awaitingDiceChoice, setAwaitingDiceChoice,
    diceChoiceCountdownMs, setDiceChoiceCountdownMs,
    diceChoiceKey, setDiceChoiceKey,
    botDecisionReason, setBotDecisionReason,
    liveMsg, setLiveMsg,
    pulse, setPulse,
    slideMs, setSlideMs,
    exitAsk, setExitAsk,
    result, setResult,
    resetForNewTurn,
    resetForMatchInit,
    cancelPreselectedDice,
  };
}
