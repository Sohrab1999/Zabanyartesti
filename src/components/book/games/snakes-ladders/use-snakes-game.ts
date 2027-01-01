"use client";
/** هوک ارکستراسیون بازی «مار و پله واژگانی» — فاز ۴ نسل دوم. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { QuizQuestionSeed } from "@/data/types";
import { useBook, useBookData } from "@/lib/book-context";
import { buzz } from "../kit/haptics";
import { useHintCoach } from "../kit/hint-coach";
import { playSound } from "../kit/sound-engine";
import { createGameSession } from "../kit/telemetry";
import { faNum } from "../shared";
import { buildInitialMatchData, clearSnakesSession, loadSnakesSession, persistTurnAutosave, type SnakesSavedSession } from "./autosave";
import { evaluateBotDiceDecision, getBotDelayForPersona, getBotSkillForPersona } from "./bot-ai";
import { buildAllDiceModeOptions, getLoadedDiceTimeoutMs } from "./dice-tactics";
import { appendMatchMistake, createMatchMistake, getWrongFeedbackDelayMs, resolveQuestionFeedbackNote } from "./feedback-logic";
import { buildStartConfig, createEmptyMatchState, resolveResumePayload, type ActiveMatchConfig } from "./match-config";
import { createQuestionDeck, drawNextQuestion } from "./question-deck";
import { computeLandingPreviews, createInitialInventory, resolveLanding, rollDiceForMode } from "./tactical-engine";
import { emitLandingFeedback, finalizeSnakesMatch, handleHumanAnswerEffects } from "./turn-actions";
import { BOT_SKILL, DICE_FLIPS, GAME_KEY, JUMP_MS, MIN_POOL, STEP_MS, wrongIndexOf, type DiceChoiceMode, type Journey, type MatchMistake, type Phase, type Player, type PlayerInventory, type PStats } from "./types";
import { useSnakesSetup } from "./use-snakes-setup";
import { useSnakesKeyboard, useTurnTimer } from "./use-turn-timer";
import { useTurnUiState } from "./use-turn-ui-state";

export function useSnakesGame() {
  const data = useBookData(), activeBookId: string = useBook().bookId ?? "";
  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const setup = useSnakesSetup(activeBookId, data), ui = useTurnUiState();
  const [phase, setPhase] = useState<Phase>("setup"), [players, setPlayers] = useState<Player[]>([]), [positions, setPositions] = useState<number[]>([]);
  const [stats, setStats] = useState<PStats[]>([]), [inventories, setInventories] = useState<PlayerInventory[]>([]), [mistakes, setMistakes] = useState<MatchMistake[]>([]);
  const [cur, setCur] = useState(0), [q, setQ] = useState<QuizQuestionSeed | null>(null), [qNum, setQNum] = useState(0), [rolls, setRolls] = useState(0);

  const mRef = useRef(createEmptyMatchState(BOT_SKILL));
  const timer = useTurnTimer(activeBookId, phase, ui.setLiveMsg);
  const hint = useHintCoach(GAME_KEY), hintRef = useRef(hint);
  useEffect(() => { hintRef.current = hint; });

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setup.setSavedSession(loadSnakesSession(activeBookId)); setup.setActiveSeed(null); setPhase("setup");
    setPlayers([]); setPositions([]); setStats([]); setInventories([]); setMistakes([]); setQ(null); setQNum(0); setRolls(0);
    ui.resetForMatchInit(0);
    if (setup.rawLesson !== setup.lesson) setup.setLesson(setup.lesson);
  }
  useEffect(() => { mRef.current = createEmptyMatchState(BOT_SKILL, true); }, [activeBookId]);

  const activeInv = useMemo(() => inventories[cur] ?? createInitialInventory(), [inventories, cur]);
  const landingPreviews = useMemo(() => computeLandingPreviews(positions[cur] ?? 0, setup.activeBoard, activeInv, ui.diceMode), [positions, cur, setup.activeBoard, activeInv, ui.diceMode]);
  const diceOptions = useMemo(() => buildAllDiceModeOptions(positions[cur] ?? 0, setup.activeBoard, activeInv), [positions, cur, setup.activeBoard, activeInv]);

  const persistCurrentMatch = (turnIdx: number, nextQNum: number): SnakesSavedSession | null => {
    const m = mRef.current;
    return scopedBookId !== activeBookId || m.players.length === 0 ? null : persistTurnAutosave(activeBookId, { boardId: m.cfg.boardId, seed: m.cfg.seed, mode: m.cfg.mode, botPersona: m.cfg.botPersona, count: m.cfg.count, lesson: m.cfg.lesson, cat: m.cfg.cat, cur: turnIdx, qNum: nextQNum, secs: timer.secsRef.current }, m);
  };
  function bumpStats(p: number, ok: boolean): void {
    const s = mRef.current.stats[p]; if (!s) return;
    s.asked += 1; if (ok) s.correct += 1; else s.wrong += 1; setStats(mRef.current.stats.map((x) => ({ ...x })));
  }
  function beginTurn(p: number, isBonusTurn = false): void {
    const m = mRef.current; m.cur = p; setCur(p); ui.resetForNewTurn(p, isBonusTurn); m.lock = false;
    const oppMax = Math.max(0, ...m.pos.filter((_, idx) => idx !== p));
    m.q = drawNextQuestion(m.deck, { position: m.pos[p] ?? 0, board: m.cfg.board, opponentMaxPos: oppMax }).question;
    setQ(m.q); m.qNum += 1; setQNum(m.qNum); persistCurrentMatch(p, m.qNum);
    const pl = m.players[p]; ui.setLiveMsg(`نوبت ${pl?.name ?? ""}${pl?.isBot ? " — ربات دارد فکر می‌کند…" : ""}`);
    if (pl?.isBot) timer.later(() => botAnswer(p), getBotDelayForPersona(pl.persona ?? m.cfg.botPersona));
  }
  function executeRoll(p: number, chosenMode: DiceChoiceMode): void {
    const m = mRef.current; timer.clearTimers(); ui.setAwaitingDiceChoice(false); ui.setDiceChoiceCountdownMs(null); ui.setDiceMode(chosenMode);
    if (chosenMode !== "standard" && (m.inv[p]?.loadedDice ?? 0) > 0) {
      m.inv[p] = { ...m.inv[p]!, loadedDice: m.inv[p]!.loadedDice - 1 }; setInventories(m.inv.map((iv) => ({ ...iv })));
    }
    playSound("click"); buzz("light"); m.rolls += 1; setRolls(m.rolls); ui.setLiveMsg("تاس انداخته شد…");
    const d = rollDiceForMode(chosenMode); let flips = 0;
    const cycle = (): void => {
      flips += 1;
      if (flips <= DICE_FLIPS) { ui.setDiceFace(rollDiceForMode(chosenMode)); ui.setDicePop((k) => k + 1); timer.later(cycle, 90); }
      else { ui.setDiceFace(d); ui.setDicePop((k) => k + 1); ui.setLiveMsg(`تاس ${faNum(d)} آمد — مهره ${m.players[p]?.name ?? ""} حرکت می‌کند`); timer.later(() => hop(p, d), 420); }
    };
    timer.later(cycle, 320);
  }
  function proceedAfterCorrect(p: number): void {
    const m = mRef.current, pl = m.players[p], inv = m.inv[p] ?? createInitialInventory();
    if (pl?.isBot) {
      const dec = evaluateBotDiceDecision(m.pos[p] ?? 0, m.cfg.board, inv, pl.persona ?? m.cfg.botPersona, Math.max(0, ...m.pos), ui.diceMode);
      ui.setBotDecisionReason(dec.reasonFa); executeRoll(p, dec.chosenMode); return;
    }
    if (inv.loadedDice > 0 && ui.diceMode === "standard") {
      const timeoutMs = getLoadedDiceTimeoutMs(m.cfg.mode);
      ui.setDiceChoiceCountdownMs(timeoutMs); ui.setDiceChoiceKey((k) => k + 1); ui.setAwaitingDiceChoice(true);
      ui.setLiveMsg(timeoutMs !== null ? "تاس طلایی داری! تا ۵ ثانیه بازهٔ ۱–۳، ۴–۶ یا عادی را انتخاب کن" : "تاس طلایی داری! بازهٔ ۱–۳، ۴–۶ یا عادی [Space] را انتخاب کن");
      if (timeoutMs !== null) timer.later(() => executeRoll(p, "standard"), timeoutMs);
      return;
    }
    executeRoll(p, inv.loadedDice > 0 ? ui.diceMode : "standard");
  }
  function hop(p: number, d: number): void {
    const m = mRef.current, to = Math.min(100, (m.pos[p] ?? 0) + d); let at = m.pos[p] ?? 0;
    const step = (): void => { if (at < to) { at += 1; m.pos[p] = at; setPositions([...m.pos]); timer.later(step, STEP_MS); } else land(p, d); };
    step();
  }
  function land(p: number, d: number): void {
    const m = mRef.current, pos = m.pos[p] ?? 0, res = resolveLanding(pos, m.cfg.board, m.inv[p] ?? createInitialInventory());
    m.inv[p] = res.nextInventory; setInventories(m.inv.map((iv) => ({ ...iv })));
    const kind = emitLandingFeedback(pos, res, m.players[p]?.name ?? "", m.jumps[p], ui.setLiveMsg);
    if (kind === "snake" || kind === "climb") {
      ui.setPulse({ cells: [pos, res.finalTile], kind: kind === "snake" ? "snake" : "ladder" }); ui.setSlideMs(JUMP_MS);
      timer.later(() => { m.pos[p] = res.finalTile; setPositions([...m.pos]); timer.later(() => { ui.setSlideMs(STEP_MS); ui.setPulse(null); afterJump(p, d); }, JUMP_MS); }, 60);
    } else afterJump(p, d);
  }
  function afterJump(p: number, d: number): void {
    const m = mRef.current; if ((m.pos[p] ?? 0) >= 100) { finish(p); return; }
    if (d === 6) toast.success(`تاس ${faNum(6)} — نوبت اضافه برای ${m.players[p]?.name ?? ""}!`);
    beginTurn(d === 6 ? p : (p + 1) % m.players.length, d === 6);
  }
  function botAnswer(p: number): void {
    const m = mRef.current, cq = m.q; if (!cq) return;
    const ok = Math.random() < m.botSkill, idx = ok ? cq.answer : wrongIndexOf(cq);
    ui.setReveal({ picked: idx, ok, byBot: true }); bumpStats(p, ok); playSound(ok ? "correct" : "wrong"); buzz(ok ? "success" : "error");
    if (ok) { ui.setLiveMsg("ربات پاسخ درست داد — تاس می‌افتد"); timer.later(() => proceedAfterCorrect(p), 550); }
    else { toast.error(`${m.players[p]?.name ?? "ربات"} بند شد!`); timer.later(() => beginTurn((p + 1) % m.players.length), 1050); }
  }
  function answerHuman(idx: number, viaKey?: number): void {
    const m = mRef.current, p = m.cur, cq = m.q;
    if (m.lock || timer.pausedRef.current || !cq || m.players[p]?.isBot) return;
    m.lock = true; const ok = idx === cq.answer; ui.setReveal({ picked: idx, ok, byBot: false }); bumpStats(p, ok);
    handleHumanAnswerEffects({ ok, q: cq, pickedIdx: idx, viaKey, knownVocabSet: setup.knownVocabSet, recordMistake: (err) => hintRef.current.recordMistake(err), setLiveMsg: ui.setLiveMsg });
    if (ok) { timer.later(() => proceedAfterCorrect(p), 350); return; }
    const note = resolveQuestionFeedbackNote(cq, setup.vocabMeanings);
    m.mistakes = appendMatchMistake(m.mistakes, createMatchMistake({ q: cq, qNum: m.qNum, pickedIdx: idx, playerName: m.players[p]?.name ?? "", explanation: note }));
    setMistakes(m.mistakes);
    const delayMs = getWrongFeedbackDelayMs(m.cfg.mode, Boolean(note)), nextTurn = (p + 1) % m.players.length;
    ui.setWrongFeedback({ key: m.qNum, explanation: note, delayMs, nextTurn });
    timer.later(() => beginTurn(nextTurn), delayMs);
  }
  function continueAfterWrong(): void {
    const wf = ui.wrongFeedbackRef.current;
    if (!wf || timer.pausedRef.current) return;
    timer.clearTimers(); ui.setWrongFeedback(null); beginTurn(wf.nextTurn);
  }
  function initMatchState(cfg: ActiveMatchConfig, deckPool: QuizQuestionSeed[], ps: Player[], initPos: number[], initStats: PStats[], initJumps: Journey[], initInv: PlayerInventory[], initRolls: number, initQNum: number, initSecs: number, firstTurn: number, initMistakes: MatchMistake[] = []): void {
    const m = mRef.current; timer.clearTimers(); m.cfg = cfg; m.players = ps; setPlayers(ps); m.pos = initPos; setPositions([...initPos]);
    m.stats = initStats; setStats(initStats.map((s) => ({ ...s }))); m.jumps = initJumps;
    m.inv = initInv; setInventories(initInv.map((iv) => ({ ...iv }))); m.mistakes = initMistakes.map((x) => ({ ...x })); setMistakes(m.mistakes);
    m.rolls = initRolls; setRolls(initRolls); m.qNum = initQNum; setQNum(initQNum);
    m.deck = createQuestionDeck(deckPool, setup.knownVocabSet); ui.resetForMatchInit(initSecs);
    timer.resetRoundClock(initSecs); timer.resume(); hintRef.current.reset();
    m.botSkill = cfg.mode === "bot" ? getBotSkillForPersona(cfg.botPersona, activeBookId) : BOT_SKILL;
    timer.sessionRef.current = createGameSession({ game: GAME_KEY, level: cfg.mode === "bot" ? "players:2+bot" : `players:${ps.length}` });
    timer.sessionRef.current.start(); setPhase("playing"); beginTurn(firstTurn);
  }
  function start(): void {
    if (setup.pool.length < MIN_POOL) { toast.error("سؤال کافی در این محدوده نیست — محدودهٔ دیگری را انتخاب کن"); return; }
    clearSnakesSession(activeBookId); setup.setSavedSession(null);
    const cfg = buildStartConfig({ boardId: setup.boardId, mode: setup.mode, botPersona: setup.botPersona, count: setup.count, lesson: setup.lesson, cat: setup.cat });
    const d = buildInitialMatchData(setup.mode, setup.count, setup.names, setup.botPersona);
    setup.setActiveSeed(cfg.seed ?? null); initMatchState(cfg, setup.pool, d.players, d.positions, d.stats, d.jumps, d.inventories, 0, 0, 0, 0, []);
  }
  function resumeSavedSession(): void {
    const snap = setup.savedSession; if (!snap) return;
    const resolved = resolveResumePayload(snap, data.quiz.seed, setup.lessons);
    if (!resolved) { toast.error("سؤال کافی برای ادامهٔ این دور موجود نیست"); return; }
    const { cfg, pool: resPool } = resolved;
    setup.setBoardIdRaw(cfg.boardId); setup.setActiveSeed(cfg.seed ?? null); setup.setMode(cfg.mode); setup.setBotPersona(cfg.botPersona); setup.setCount(cfg.count); setup.setLesson(cfg.lesson); setup.setCat(cfg.cat);
    initMatchState(cfg, resPool, snap.players, [...snap.positions], snap.stats.map((s) => ({ ...s })), snap.jumps.map((j) => ({ ...j })), snap.inventories.map((iv) => ({ ...iv })), snap.rolls, Math.max(0, snap.qNum - 1), snap.secs, snap.cur, snap.mistakes ?? []);
  }
  function finish(winnerIdx: number): void {
    const m = mRef.current, spent = timer.secsRef.current, scope = m.cfg.mode === "bot" ? "vs-bot" : "hotseat", jr = m.jumps[winnerIdx] ?? { up: 0, down: 0 };
    timer.clearTimers(); clearSnakesSession(activeBookId); setup.setSavedSession(null); m.lock = true; timer.sessionRef.current?.end("finish");
    const res = finalizeSnakesMatch({ activeBookId, boardId: m.cfg.boardId, boardSeed: m.cfg.seed, mode: m.cfg.mode, modeScope: scope, lesson: m.cfg.lesson, spent, rolls: m.rolls, journey: jr, winnerIdx, players: m.players, stats: m.stats, positions: m.pos, winnerStars: m.inv[winnerIdx]?.stars ?? 0 });
    ui.setResult({ winner: winnerIdx, isRecord: res.isRecord, xpGained: res.xpGained, finalSecs: spent, journey: jr, dailyRecord: res.dailyRecord, isNewDailyRecord: res.isNewDailyRecord });
    ui.setLiveMsg(`${m.players[winnerIdx]?.name ?? ""} برنده شد!`); setPhase("done");
  }
  function exitToSetup(save: boolean): void {
    const m = mRef.current, snap = save ? persistCurrentMatch(m.cur, Math.max(1, m.qNum)) : null;
    if (!save) clearSnakesSession(activeBookId);
    timer.clearTimers(); m.lock = false; timer.sessionRef.current?.abandon("exit");
    setup.setSavedSession(snap); ui.setExitAsk(false); timer.resume(); setPhase("setup");
    if (save) toast.success("پیشرفت بازی ذخیره شد — هر زمان خواستی ادامه بده!");
  }
  const refs = useRef({ answerHuman, executeRoll, continueAfterWrong });
  useEffect(() => { refs.current = { answerHuman, executeRoll, continueAfterWrong }; });
  const stableAnswer = useCallback((idx: number, viaKey?: number) => refs.current.answerHuman(idx, viaKey), []);
  const stableChooseDice = useCallback((m: DiceChoiceMode) => refs.current.executeRoll(mRef.current.cur, m), []);
  const stableContinueWrong = useCallback(() => refs.current.continueAfterWrong(), []);
  useSnakesKeyboard(phase, ui.exitAsk, timer.tutorialOpen, ui.awaitingDiceChoice, ui.wrongFeedback !== null, stableAnswer, stableChooseDice, stableContinueWrong);
  return {
    ...timer, ...setup, ...ui.result, phase, setPhase, players, positions, stats, inventories, mistakes, cur, q, qNum,
    reveal: ui.reveal, wrongFeedback: ui.wrongFeedback, turnHandoff: ui.turnHandoff, diceFace: ui.diceFace, dicePop: ui.dicePop,
    diceMode: ui.diceMode, setDiceMode: ui.setDiceMode, awaitingDiceChoice: ui.awaitingDiceChoice, diceChoiceCountdownMs: ui.diceChoiceCountdownMs,
    diceChoiceKey: ui.diceChoiceKey, diceOptions, chooseDiceAndRoll: stableChooseDice, cancelPreselectedDice: ui.cancelPreselectedDice,
    continueAfterWrong: stableContinueWrong, botDecisionReason: ui.botDecisionReason, landingPreviews, liveMsg: ui.liveMsg, pulse: ui.pulse,
    rolls, slideMs: ui.slideMs, exitAsk: ui.exitAsk, setExitAsk: ui.setExitAsk, answerHuman: stableAnswer, start, hint, resumeSavedSession,
    handleExitClick: () => phase === "playing" && ui.setExitAsk(true), saveAndExit: () => exitToSetup(true), confirmExit: () => exitToSetup(false),
    discardSavedSession: () => { clearSnakesSession(activeBookId); setup.setSavedSession(null); },
  };
}
