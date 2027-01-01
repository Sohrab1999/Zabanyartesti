"use client";

import { useEffect, useRef, useState } from "react";
import type { QuizQuestionSeed } from "@/data/types";
import {
  evaluateDuelBotRoundPlan,
  type DuelBotPersona,
  type DuelOpponentMode,
} from "./duel-bot-ai";

export interface ScheduleLocalBotInput {
  q: QuizQuestionSeed;
  botOrder: number[];
  mode: DuelOpponentMode;
  persona: DuelBotPersona;
  humanWins: number;
  botWins: number;
  humanStreak: number;
  roundNum: number;
  totalRounds: number;
  canPick: () => boolean;
  onBotPick: (displayIdx: number) => void;
}

export function useLocalDuelBot(activeBookId: string) {
  const [botStatusFa, setBotStatusFa] = useState("");
  const botTimerRef = useRef<number | null>(null);

  function clearBotTimer(): void {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }

  function scheduleBotPick(input: ScheduleLocalBotInput): void {
    clearBotTimer();
    if (input.mode !== "bot") {
      setBotStatusFa("");
      return;
    }
    const plan = evaluateDuelBotRoundPlan({
      q: input.q,
      botOrder: input.botOrder,
      persona: input.persona,
      humanWins: input.humanWins,
      botWins: input.botWins,
      humanStreak: input.humanStreak,
      roundNum: input.roundNum,
      totalRounds: input.totalRounds,
    });
    setBotStatusFa(plan.statusLabelFa);
    botTimerRef.current = window.setTimeout(() => {
      botTimerRef.current = null;
      if (input.canPick()) {
        input.onBotPick(plan.pickedDisplayIdx);
        setBotStatusFa("پاسخ ربات ثبت شد");
      }
    }, plan.reactionDelayMs);
  }

  useEffect(() => clearBotTimer, [activeBookId]);
  useEffect(() => () => clearBotTimer(), []);

  return { botStatusFa, setBotStatusFa, clearBotTimer, scheduleBotPick };
}
