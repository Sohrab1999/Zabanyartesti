"use client";

import { useCallback, useEffect, useRef } from "react";
import type { QuizQuestionSeed } from "@/data/types";
import type { GhostChallenge } from "@/lib/duel/room-types";
import { buildDuelPackFromSeeds } from "@/lib/duel/pack-generator";
import { evaluateDuelBotRoundPlan, getDuelBotMeta, type DuelBotPersona } from "./duel-bot-ai";
import {
  QUESTION_MS,
  type CatKey, type FinishedEvent, type PlayerPublic,
  type QuestionEvent, type RevealEvent, type ScoresMap,
} from "./engine";
import {
  buildOfflineFinishedEvent, createGhostRun, createOfflineStartRoster,
  scoreOfflineRound, type ActiveOfflineRun,
} from "./offline-arena-engine";

const OFFLINE_REVEAL_MS = 1_800;

export interface OfflineMatchCallbacks {
  onStart: (meta: {
    meId: string;
    mode: "offline-bot" | "ghost-challenge";
    players: PlayerPublic[];
    scores: ScoresMap;
    notice: string | null;
  }) => void;
  onQuestion: (q: QuestionEvent) => void;
  onReveal: (r: RevealEvent) => void;
  onFinish: (f: FinishedEvent, myAnswers: (number | null)[]) => void;
}

export function useOfflineBotArena(seeds: readonly QuizQuestionSeed[], cb: OfflineMatchCallbacks) {
  const runRef = useRef<ActiveOfflineRun | null>(null);
  const timersRef = useRef<number[]>([]);
  const prevTextsRef = useRef<string[]>([]);
  const cbRef = useRef(cb);
  useEffect(() => { cbRef.current = cb; });

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  }, []);

  const stop = useCallback(() => { clearAllTimers(); runRef.current = null; }, [clearAllTimers]);
  const emitRoundRef = useRef<(run: ActiveOfflineRun) => void>(() => {});
  const revealRoundRef = useRef<(run: ActiveOfflineRun) => void>(() => {});

  useEffect(() => {
    const revealRound = (run: ActiveOfflineRun) => {
      if (run.revealed || runRef.current !== run) return;
      run.revealed = true;
      clearAllTimers();
      cbRef.current.onReveal(scoreOfflineRound(run));
      schedule(() => {
        if (runRef.current !== run) return;
        if (run.qIndex + 1 >= run.pack.length) {
          const fin = buildOfflineFinishedEvent(run);
          runRef.current = null;
          cbRef.current.onFinish(fin, run.myAnswers);
          return;
        }
        run.qIndex += 1;
        emitRoundRef.current(run);
      }, OFFLINE_REVEAL_MS);
    };

    const emitRound = (run: ActiveOfflineRun) => {
      if (runRef.current !== run) return;
      clearAllTimers();
      const now = Date.now();
      const q = run.pack[run.qIndex]!;
      run.qStartedAt = now; run.myChoice = null; run.botChoice = null; run.revealed = false;
      cbRef.current.onQuestion({ index: run.qIndex, total: run.pack.length, text: q.text, options: q.options, endsAt: now + QUESTION_MS, serverNow: now });

      if (run.mode === "offline-bot") {
        const plan = evaluateDuelBotRoundPlan({
          q: { lesson: 0, scope: "lesson", level: "medium", category: "vocabulary", text: q.text, options: q.options, answer: q.answer },
          botOrder: [0, 1, 2, 3].slice(0, q.options.length),
          persona: run.persona, humanWins: run.meCorrect, botWins: run.oppCorrect,
          humanStreak: 0, roundNum: run.qIndex + 1, totalRounds: run.pack.length,
        });
        schedule(() => {
          if (runRef.current !== run || run.revealed) return;
          run.botChoice = plan.pickedDisplayIdx; run.botAnsweredAt = Date.now();
          if (run.myChoice !== null) revealRoundRef.current(run);
        }, Math.min(plan.reactionDelayMs, QUESTION_MS - 1_200));
      }
      schedule(() => revealRoundRef.current(run), QUESTION_MS);
    };

    revealRoundRef.current = revealRound;
    emitRoundRef.current = emitRound;
  }, [clearAllTimers, schedule]);

  const startBotMatch = useCallback((opts: { name: string; lesson: number; cat: CatKey; rounds: number; persona?: DuelBotPersona; isRematch?: boolean }) => {
    clearAllTimers();
    const pack = buildDuelPackFromSeeds(seeds, {
      lesson: opts.lesson, category: opts.cat, rounds: opts.rounds,
      excludeTexts: opts.isRematch ? prevTextsRef.current : [],
    });
    if (pack.length === 0) return false;
    prevTextsRef.current = [...new Set([...prevTextsRef.current, ...pack.map((q) => q.text)])].slice(-40);
    const persona = opts.persona ?? "adaptive";
    const botMeta = getDuelBotMeta(persona);
    const meName = opts.name.trim() || "تو";
    const now = Date.now();
    const run: ActiveOfflineRun = {
      mode: "offline-bot", pack, qIndex: 0, qStartedAt: now, matchStartedAt: now,
      meId: "local_me", meName, meScore: 0, meCorrect: 0,
      oppId: "local_bot", oppName: botMeta.nameFa, oppScore: 0, oppCorrect: 0,
      persona, myChoice: null, myAnsweredAt: 0, botChoice: null, botAnsweredAt: 0,
      myAnswers: [], revealed: false, ghostTargetScore: 0, ghostTargetCorrect: 0,
    };
    runRef.current = run;
    const roster = createOfflineStartRoster("local_me", meName, "local_bot", botMeta.nameFa);
    cbRef.current.onStart({
      meId: "local_me", mode: "offline-bot", ...roster,
      notice: opts.isRematch ? "دور جدید با سؤالات تازه شروع شد!" : `حالت آفلاین فوری — حریف تو: ${botMeta.nameFa}`,
    });
    emitRoundRef.current(run);
    return true;
  }, [clearAllTimers, seeds]);

  const startGhostChallenge = useCallback((name: string, challenge: GhostChallenge) => {
    clearAllTimers();
    const run = createGhostRun(name, challenge);
    runRef.current = run;
    const roster = createOfflineStartRoster(run.meId, run.meName, run.oppId, run.oppName);
    cbRef.current.onStart({
      meId: run.meId, mode: "ghost-challenge", ...roster,
      notice: `چالش نوبتی از ${challenge.creatorName} — هدف: شکستن امتیاز ${challenge.creatorScore}`,
    });
    emitRoundRef.current(run);
  }, [clearAllTimers]);

  const submitAnswer = useCallback((choice: number) => {
    const run = runRef.current;
    if (!run || run.revealed || run.myChoice !== null) return false;
    run.myChoice = choice; run.myAnsweredAt = Date.now();
    if (run.mode === "ghost-challenge" || run.botChoice !== null) revealRoundRef.current(run);
    return true;
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);
  return { startBotMatch, startGhostChallenge, submitAnswer, stop };
}
