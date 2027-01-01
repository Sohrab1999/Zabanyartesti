"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { QuizQuestionSeed } from "@/data/types";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { useUserName } from "@/lib/name-store";
import { bumpPlays, faNum, loadBest, pickUnique, saveAttempt, saveBest, shuffle, subscribeGameData } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import {
  ALL_LESSON, BASE_ORDER, calcLocalDuelScore, evaluateDuelRound, filterDuelPool, GAME_KEY, makeDistinctOrders, resolveDuelLesson, RESULT_MS, ROUND_TIME,
  type BestRecord, type CatKey, type DuelConfig, type DuelReviewEntry, type LocalPhase, type RoundOutcome, type RoundWinner,
} from "./engine";
import { getDuelBotMeta, type DuelBotPersona, type DuelOpponentMode } from "./duel-bot-ai";
import { calcLocalRoundPoints, readSyncedDuelName, writeSyncedDuelName } from "./duel-local-helpers";
import { useLocalDuelClock } from "./use-local-duel-clock";
import { useLocalDuelBot } from "./use-local-duel-bot";

export interface DuelTapOrigin { originX: number; originY: number; targetX?: number; targetY?: number; }

export function useLocalDuel() {
  const data = useBookData(), activeBookId: string = useBook().bookId ?? "";
  const [scopedBookId, setScopedBookId] = useState(activeBookId), [phase, setPhase] = useState<LocalPhase>("setup");
  const [opponentMode, setOpponentMode] = useState<DuelOpponentMode>("bot"), [botPersona, setBotPersona] = useState<DuelBotPersona>("adaptive");
  const savedUserName = useUserName();
  const [p1Draft, setP1Draft] = useState<string | null>(() => readSyncedDuelName()), [p2Name, setP2Name] = useState("بازیکن ۲");
  const p1Name = p1Draft ?? (savedUserName.trim() || "بازیکن ۱");
  const setP1Name = (v: string) => { setP1Draft(v); writeSyncedDuelName(v); };
  const lessons = useMemo(() => [...new Set(data.quiz.seed.map((item) => item.lesson))].sort((a, b) => a - b), [data.quiz.seed]);
  const [rounds, setRounds] = useState<number>(7), [rawLesson, setLesson] = useState<number>(ALL_LESSON), [cat, setCat] = useState<CatKey>("all");
  const lesson = resolveDuelLesson(rawLesson, lessons);
  const [q, setQ] = useState<QuizQuestionSeed | null>(null), [roundNum, setRoundNum] = useState(0);
  const [p1Order, setP1Order] = useState<number[]>(BASE_ORDER), [p2Order, setP2Order] = useState<number[]>(BASE_ORDER);
  const [p1Pick, setP1Pick] = useState<number | null>(null), [p2Pick, setP2Pick] = useState<number | null>(null);
  const [result, setResult] = useState<RoundOutcome | null>(null), [wins1, setWins1] = useState(0), [wins2, setWins2] = useState(0);
  const [streak1, setStreak1] = useState(0), [streak2, setStreak2] = useState(0);
  const [liveMsg, setLiveMsg] = useState(""), [matchSecs, setMatchSecs] = useState(0), [winner, setWinner] = useState<RoundWinner>(-1), [isRecord, setIsRecord] = useState(false);
  const [reviewLog, setReviewLog] = useState<DuelReviewEntry[]>([]), [p1Deltas, setP1Deltas] = useState<number[]>([]), [srsAddedCount, setSrsAddedCount] = useState(0);
  const srsAddedRef = useRef(0), qRef = useRef<QuizQuestionSeed | null>(null), deckRef = useRef<QuizQuestionSeed[]>([]);
  const qiRef = useRef(0), roundNoRef = useRef(0), p1PickRef = useRef<number | null>(null), p2PickRef = useRef<number | null>(null);
  const p1MsRef = useRef(0), p2MsRef = useRef(0), p1TapRef = useRef<DuelTapOrigin | null>(null), p2TapRef = useRef<DuelTapOrigin | null>(null);
  const p1OrderRef = useRef<number[]>(BASE_ORDER), p2OrderRef = useRef<number[]>(BASE_ORDER);
  const wins1Ref = useRef(0), wins2Ref = useRef(0), streakRef = useRef<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
  const configRef = useRef<DuelConfig>({ lesson: ALL_LESSON, rounds: 7, p1: "بازیکن ۱", p2: "بازیکن ۲" });
  const modeRef = useRef<DuelOpponentMode>("bot"), personaRef = useRef<DuelBotPersona>("adaptive");

  const clk = useLocalDuelClock(activeBookId, phase, setPhase, setLiveMsg);
  const bot = useLocalDuelBot(activeBookId);
  const pool = useMemo(() => filterDuelPool(data.quiz.seed, lesson, cat), [data.quiz.seed, lesson, cat]);
  const countFor = (l: number) => filterDuelPool(data.quiz.seed, l, cat).length;
  const bestScope = `${lesson === ALL_LESSON ? "all" : lesson}:${rounds}`;
  const best = useSyncExternalStore(subscribeGameData, () => loadBest<BestRecord>(activeBookId, GAME_KEY, bestScope)?.score ?? null, () => null);
  const name1 = p1Name.trim() || "بازیکن ۱", name2 = opponentMode === "bot" ? getDuelBotMeta(botPersona).nameFa : (p2Name.trim() || "بازیکن ۲");

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setQ(null); setRoundNum(0); setP1Pick(null); setP2Pick(null); setResult(null);
    setWins1(0); setWins2(0); setStreak1(0); setStreak2(0); bot.setBotStatusFa(""); setLiveMsg(""); setMatchSecs(0);
    setWinner(-1); setIsRecord(false); setReviewLog([]); setP1Deltas([]); setSrsAddedCount(0); if (rawLesson !== lesson) setLesson(lesson);
    clk.setExitAsk(false); clk.setTimeLeft(ROUND_TIME);
  }
  useEffect(() => {
    qRef.current = null; deckRef.current = []; qiRef.current = 0; roundNoRef.current = 0; srsAddedRef.current = 0;
    p1PickRef.current = null; p2PickRef.current = null; wins1Ref.current = 0; wins2Ref.current = 0; streakRef.current = { p1: 0, p2: 0 };
  }, [activeBookId]);

  function startRound(idx: number): void {
    bot.clearBotTimer();
    let deck = deckRef.current, i = idx;
    if (i >= deck.length) { deck = shuffle(deck); deckRef.current = deck; i = 0; }
    qiRef.current = i; const nq = deck[i]!; qRef.current = nq;
    const [o1, o2] = makeDistinctOrders();
    p1OrderRef.current = o1; p2OrderRef.current = o2; p1PickRef.current = null; p2PickRef.current = null;
    p1MsRef.current = 0; p2MsRef.current = 0; p1TapRef.current = null; p2TapRef.current = null;
    clk.judgedRef.current = false; clk.timeRef.current = ROUND_TIME; clk.roundStartRef.current = Date.now();
    roundNoRef.current += 1;
    setQ(nq); setP1Order(o1); setP2Order(o2); setP1Pick(null); setP2Pick(null); setResult(null);
    clk.setTimeLeft(ROUND_TIME); setRoundNum(roundNoRef.current);
    setLiveMsg(`دور ${faNum(roundNoRef.current)} از ${faNum(configRef.current.rounds)} شروع شد — ${modeRef.current === "bot" ? "سریع‌تر از ربات پاسخ بده" : "هر دو بازیکن جواب بدهید"}`);
    bot.scheduleBotPick({
      q: nq, botOrder: o2, mode: modeRef.current, persona: personaRef.current,
      humanWins: wins1Ref.current, botWins: wins2Ref.current, humanStreak: streakRef.current.p1,
      roundNum: roundNoRef.current, totalRounds: configRef.current.rounds,
      canPick: () => !clk.overRef.current && !clk.pausedRef.current && !clk.judgedRef.current,
      onBotPick: (dIdx) => pick(1, dIdx),
    });
  }

  function finish(): void {
    if (clk.overRef.current) return;
    bot.clearBotTimer(); clk.overRef.current = true; clk.judgedRef.current = true; clk.clearTimers();
    const cf = configRef.current, w1 = wins1Ref.current, w2 = wins2Ref.current;
    const finalWinner: RoundWinner = w1 > w2 ? 0 : w2 > w1 ? 1 : -1;
    const spent = Math.max(1, Math.round((Date.now() - clk.startAtRef.current) / 1000));
    touchStreak(); recordStudySession(); bumpPlays(activeBookId, GAME_KEY);
    clk.sessionRef.current?.end("finish"); playSound("finish"); buzz("success");
    const score = calcLocalDuelScore(w1, w2);
    saveAttempt(activeBookId, GAME_KEY, {
      lesson: cf.lesson === ALL_LESSON ? 0 : cf.lesson, total: cf.rounds, correct: w1, duration: spent,
      detail: { score, p1: w1, p2: w2, p1Name: cf.p1, p2Name: cf.p2, winner: finalWinner, mode: modeRef.current },
    });
    const scope = `${cf.lesson === ALL_LESSON ? "all" : cf.lesson}:${cf.rounds}`;
    const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, scope);
    const rec = w1 > 0 && (prev === null || w1 > prev.score);
    if (rec) {
      saveBest(activeBookId, GAME_KEY, scope, { score: w1 }); playSound("record"); buzz("record");
      globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: w1, flashTone: "amber" });
    }
    setIsRecord(rec); setMatchSecs(spent); setWinner(finalWinner); setPhase("done");
  }

  function judge(): void {
    if (clk.judgedRef.current || !qRef.current) return;
    bot.clearBotTimer(); clk.judgedRef.current = true;
    const nq = qRef.current, a1 = p1PickRef.current, a2 = p2PickRef.current;
    const out = evaluateDuelRound(nq.answer, a1, a2, p1MsRef.current, p2MsRef.current);
    setReviewLog((prev) => [...prev, { id: `${roundNoRef.current}-${nq.text.slice(0, 16)}`, text: nq.text, options: nq.options, answer: nq.answer, myChoice: a1, lesson: nq.lesson, category: nq.category }]);
    setP1Deltas((prev) => [...prev, calcLocalRoundPoints(out.c1, p1MsRef.current)]);
    if (nq.category === "vocabulary") {
      if (a1 !== null && !out.c1) { seedReviewFromQuiz(nq.options[nq.answer]!); srsAddedRef.current += 1; setSrsAddedCount(srsAddedRef.current); }
      if (modeRef.current === "human" && a2 !== null && !out.c2) seedReviewFromQuiz(nq.options[nq.answer]!);
    }
    if (out.winner === 0) {
      wins1Ref.current += 1; streakRef.current = { p1: streakRef.current.p1 + 1, p2: 0 };
      if (out.c2) globalFeedbackBus.emit({ kind: "on_correct", tier: "medium", flashTone: "amber" });
      globalFeedbackBus.emit({ kind: "on_combo", tier: "large", scoreDelta: 1, comboCount: Math.max(2, streakRef.current.p1), flashTone: "emerald", ...p1TapRef.current });
    } else if (out.winner === 1) {
      wins2Ref.current += 1; streakRef.current = { p1: 0, p2: streakRef.current.p2 + 1 };
      if (out.c1) globalFeedbackBus.emit({ kind: "on_correct", tier: "medium", flashTone: "emerald" });
      globalFeedbackBus.emit({ kind: "on_combo", tier: "large", scoreDelta: 1, comboCount: Math.max(2, streakRef.current.p2), flashTone: "amber", ...p2TapRef.current });
    } else {
      streakRef.current = { p1: 0, p2: 0 };
      globalFeedbackBus.emit({ kind: "on_error", tier: "medium", flashTone: "rose" });
    }
    setWins1(wins1Ref.current); setWins2(wins2Ref.current); setStreak1(streakRef.current.p1); setStreak2(streakRef.current.p2); setResult(out);
    playSound(out.c1 ? "correct" : "wrong"); buzz(out.c1 ? "success" : "error");
    playSound(out.c2 ? "win" : "shoot"); buzz(out.c2 ? "success" : "error");
    setLiveMsg(out.winner === -1 ? `دور ${faNum(roundNoRef.current)}: تساوی — هیچ‌کدام درست جواب نداد` : `دور ${faNum(roundNoRef.current)}: ${out.winner === 0 ? configRef.current.p1 : configRef.current.p2} برندهٔ دور شد`);
    clk.later(() => { if (!clk.overRef.current) { if (roundNoRef.current >= configRef.current.rounds) finish(); else startRound(qiRef.current + 1); } }, RESULT_MS);
  }

  function pick(player: 0 | 1, displayIdx: number, tap?: DuelTapOrigin): void {
    if (clk.overRef.current || clk.pausedRef.current || clk.judgedRef.current || !qRef.current) return;
    const orig = (player === 0 ? p1OrderRef.current : p2OrderRef.current)[displayIdx];
    if (orig === undefined) return;
    if (player === 0) {
      if (p1PickRef.current !== null) return;
      p1PickRef.current = orig; p1MsRef.current = Math.max(0, Date.now() - clk.roundStartRef.current); p1TapRef.current = tap ?? null; setP1Pick(orig);
    } else {
      if (p2PickRef.current !== null) return;
      p2PickRef.current = orig; p2MsRef.current = Math.max(0, Date.now() - clk.roundStartRef.current); p2TapRef.current = tap ?? null; setP2Pick(orig);
    }
    if ((player === 0 ? p2PickRef.current : p1PickRef.current) === null) setLiveMsg(`${player === 0 ? configRef.current.p1 : configRef.current.p2} جواب داد — منتظر حریف…`);
    if (p1PickRef.current !== null && p2PickRef.current !== null) judge();
  }

  function start(): void {
    const uniq = pickUnique(pool, pool.length, (item) => item.text);
    if (uniq.length < rounds) { toast.error("سؤال یکتای کافی در این محدوده نیست — محدودهٔ دیگری را انتخاب کن"); return; }
    bot.clearBotTimer(); clk.clearTimers(); deckRef.current = uniq; qiRef.current = 0; roundNoRef.current = 0; srsAddedRef.current = 0;
    clk.overRef.current = false; clk.judgedRef.current = false; wins1Ref.current = 0; wins2Ref.current = 0; streakRef.current = { p1: 0, p2: 0 };
    modeRef.current = opponentMode; personaRef.current = botPersona; configRef.current = { lesson, rounds, p1: name1, p2: name2 };
    clk.startAtRef.current = Date.now(); clk.timeRef.current = ROUND_TIME; clk.pauseAccumRef.current = 0; clk.pauseStartRef.current = 0;
    clk.resume(); clk.setExitAsk(false); clk.sessionRef.current = createGameSession({ game: GAME_KEY, level: `rounds:${rounds}:${opponentMode}` }); clk.sessionRef.current.start();
    setWins1(0); setWins2(0); setStreak1(0); setStreak2(0); setResult(null); setWinner(-1); setIsRecord(false); setMatchSecs(0); setReviewLog([]); setP1Deltas([]); setSrsAddedCount(0); setPhase("playing"); startRound(0);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" });
  }
  useEffect(() => { clk.judgeRef.current = judge; });

  return {
    activeBookId, phase, setPhase, opponentMode, setOpponentMode, botPersona, setBotPersona, botStatusFa: bot.botStatusFa,
    p1Name, setP1Name, p2Name, setP2Name, name1, name2, rounds, setRounds, lesson, setLesson, cat, setCat, lessons, countFor, best,
    q, roundNum, timeLeft: clk.timeLeft, p1Order, p2Order, p1Pick, p2Pick, result, wins1, wins2, streak1, streak2, liveMsg, matchSecs, winner, isRecord, reviewLog, p1Deltas, srsAddedCount,
    paused: clk.paused, resume: clk.resume, togglePause: clk.togglePause, exitAsk: clk.exitAsk, setExitAsk: clk.setExitAsk, handleExitOpenChange: clk.handleExitOpenChange, muted: clk.muted,
    onMuteToggle: clk.onMuteToggle, tutorialOpen: clk.tutorialOpen, handleHelp: clk.handleHelp, handleTutorialOpenChange: clk.handleTutorialOpenChange,
    handleExitClick: () => clk.handleExitOpenChange(true), confirmExit: clk.confirmExit, pick, start,
  };
}
