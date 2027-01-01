"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { VocabEntry } from "@/data/types";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { faNum, loadBest, shuffle, subscribeGameData } from "../shared";
import { playComboSound, playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { LEVEL_KNOBS, loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { countWeak, smartPick } from "../kit/smart-pick";
import { ALL_LESSONS, baseWord, GAME_KEY, HINT_COST, resolveScrambleLesson, SOLVE_POINTS, WORD_RE, type BestRec, type DetailRow, type Phase, type Tile } from "./engine";
import { useScrambleControls } from "./use-scramble-controls";

export function useScrambleGame() {
  const data = useBookData();
  const { bookId: activeBookId } = useBook();
  const bookId: string = activeBookId ?? "";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(bookId);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const lesson = resolveScrambleLesson(rawLesson, data.vocab.lessons);
  const [rounds, setRounds] = useState<number>(8);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const [deck, setDeck] = useState<VocabEntry[]>([]);
  const [idx, setIdx] = useState(0);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [slots, setSlots] = useState<(number | null)[]>([]);
  const [undoStack, setUndoStack] = useState<(number | null)[][]>([]);
  const [solved, setSolved] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [hinted, setHinted] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [detail, setDetail] = useState<DetailRow[]>([]);
  const [isRecord, setIsRecord] = useState(false);
  const [pop, setPop] = useState(false);
  const [reveal, setReveal] = useState<string | null>(null);
  const [liveMsg, setLiveMsg] = useState("");

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    setPhase("setup");
    setLesson((prev) => resolveScrambleLesson(prev, data.vocab.lessons));
    setDeck([]); setIdx(0); setTiles([]); setSlots([]); setUndoStack([]);
    setSolved(0); setSkipped(0); setHinted(0); setRoundScore(0); setDetail([]);
    setIsRecord(false); setPop(false); setReveal(null); setLiveMsg("");
  }

  const busy = pop || reveal !== null;
  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${rounds}`, level);
  const hasAttempt = solved > 0 || skipped > 0 || hinted > 0 || slots.some((s) => s !== null);
  const ctrl = useScrambleControls(bookId, lesson, scope, level, deck.length, hinted, phase, setPhase, setLiveMsg, setIsRecord, hasAttempt);
  const handleLevelChange = useCallback((lv: DifficultyKey) => { setLevel(lv); saveLevelPref(GAME_KEY, lv); }, []);

  useEffect(() => {
    if (ctrl.timer.current !== undefined) window.clearTimeout(ctrl.timer.current);
    ctrl.locked.current = false; ctrl.secsRef.current = 0;
    ctrl.sessionRef.current?.abandon("exit"); stopSpeaking();
  }, [bookId, ctrl.locked, ctrl.secsRef, ctrl.sessionRef, ctrl.timer]);

  const pool = useMemo(() => (lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)).filter((w) => WORD_RE.test(baseWord(w.word))), [data.vocab, lesson]);
  const weakCount = useMemo(() => countWeak(pool, (w) => baseWord(w.word)), [pool]);
  const hintCost = level === "normal" ? HINT_COST : Math.max(1, Math.round(HINT_COST * LEVEL_KNOBS[level].hintCostScale));
  const best = useSyncExternalStore(subscribeGameData, () => loadBest<BestRec>(bookId, GAME_KEY, scope)?.time ?? null, () => null);

  const loadWord = useCallback((entry: VocabEntry) => {
    const base = baseWord(entry.word);
    setTiles(shuffle(base.split("").map((letter, i) => ({ id: i, letter }))));
    setSlots(Array.from({ length: base.length }, () => null as number | null));
    setUndoStack([]); setPop(false);
  }, []);

  const advanceOrFinish = useCallback((nextIdx: number, finalSolved: number, finalSkipped: number, finalDetail: DetailRow[]) => {
    if (nextIdx >= deck.length) ctrl.finishRun(finalSolved, finalSkipped, finalDetail);
    else { setIdx(nextIdx); loadWord(deck[nextIdx]!); }
  }, [ctrl, deck, loadWord]);

  const solveWord = useCallback((entry: VocabEntry, finalSolved: number, finalDetail: DetailRow[]) => {
    ctrl.locked.current = true; setPop(true); setRoundScore((s) => s + SOLVE_POINTS);
    const base = baseWord(entry.word);
    recordSRS(base, true); speak(base, { speed });
    setLiveMsg(`«${base}» حل شد — درست بود! 🎉`); playSound("correct"); buzz("success");
    globalFeedbackBus.emit({ kind: finalSolved >= 2 ? "on_combo" : "on_correct", tier: "medium", scoreDelta: SOLVE_POINTS, comboCount: finalSolved, ...hudFlyCoords(), flashTone: "emerald" });
    ctrl.timer.current = window.setTimeout(() => { ctrl.locked.current = false; setPop(false); advanceOrFinish(idx + 1, finalSolved, skipped, finalDetail); }, 650);
  }, [advanceOrFinish, ctrl.locked, ctrl.timer, idx, skipped, speed]);

  const placeTile = useCallback((tileId: number) => {
    if (ctrl.locked.current || ctrl.paused || !deck[idx]) return;
    const current = deck[idx]!, empty = slots.indexOf(null), tile = tiles.find((t) => t.id === tileId);
    if (empty === -1 || !tile) return;
    setUndoStack((st) => [...st.slice(-15), slots]);
    const nextSlots = [...slots]; nextSlots[empty] = tileId; setSlots(nextSlots);
    const base = baseWord(current.word);
    if (nextSlots.every((s) => s !== null)) {
      const attempt = nextSlots.map((s) => tiles.find((t) => t.id === s)?.letter ?? "").join("");
      if (attempt === base) {
        const finalSolved = solved + 1, nextDetail = [...detail, { word: base, ok: true }];
        setSolved(finalSolved); setDetail(nextDetail); solveWord(current, finalSolved, nextDetail);
      } else {
        playSound("wrong"); buzz("error"); globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
        ctrl.hintRef.current.recordMistake({ prompt: current.meaning, answer: base, chosen: attempt.slice(0, 160) });
        setLiveMsg("چیدمان غلط از آب درآمد — یک حرف را برگردان و دوباره بچین");
      }
    } else {
      if (tile.letter === base[empty]) playComboSound(empty + 1); else playSound("click");
      buzz("light"); globalFeedbackBus.emit({ kind: "on_hit", tier: "small" });
    }
  }, [ctrl.hintRef, ctrl.locked, ctrl.paused, deck, detail, idx, slots, solveWord, solved, tiles]);

  const returnAt = useCallback((index: number) => {
    if (ctrl.locked.current || ctrl.paused || slots[index] === null) return;
    playSound("click"); buzz("light"); setUndoStack((st) => [...st.slice(-15), slots]);
    setSlots((prev) => { const next = [...prev]; next[index] = null; return next; });
  }, [ctrl.locked, ctrl.paused, slots]);

  const returnLast = useCallback(() => {
    if (ctrl.locked.current || ctrl.paused) return;
    playSound("click"); buzz("light");
    setUndoStack((st) => {
      if (st.length > 0) { setSlots(st[st.length - 1]!); return st.slice(0, -1); }
      setSlots((prev) => {
        for (let i = prev.length - 1; i >= 0; i--) if (prev[i] !== null) { const next = [...prev]; next[i] = null; return next; }
        return prev;
      });
      return st;
    });
  }, [ctrl.locked, ctrl.paused]);

  const applyHint = useCallback(() => {
    if (ctrl.locked.current || ctrl.paused || !deck[idx]) return;
    const current = deck[idx]!, empty = slots.indexOf(null), base = baseWord(current.word);
    const used = new Set(slots.filter((s): s is number => s !== null));
    const tile = empty === -1 ? undefined : tiles.find((t) => !used.has(t.id) && t.letter === base[empty]);
    if (!tile) return;
    setHinted((h) => h + 1); setRoundScore((s) => Math.max(0, s - hintCost));
    setLiveMsg(`راهنما فعال شد — ${faNum(hintCost)} امتیاز کم شد`); placeTile(tile.id);
  }, [ctrl.locked, ctrl.paused, deck, hintCost, idx, placeTile, slots, tiles]);

  const skipWord = useCallback(() => {
    if (ctrl.locked.current || ctrl.paused || !deck[idx]) return;
    const current = deck[idx]!, base = baseWord(current.word);
    ctrl.locked.current = true; recordSRS(base, false);
    const nextSkipped = skipped + 1, nextDetail = [...detail, { word: base, ok: false }];
    setSkipped(nextSkipped); setDetail(nextDetail); setReveal(base);
    setLiveMsg("واژه رد شد — پاسخ درست نشان داده می‌شود");
    playSound("wrong"); buzz("error"); globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
    ctrl.hintRef.current.recordMistake({ prompt: current.meaning, answer: base });
    ctrl.timer.current = window.setTimeout(() => { ctrl.locked.current = false; setReveal(null); advanceOrFinish(idx + 1, solved, nextSkipped, nextDetail); }, 1000);
  }, [advanceOrFinish, ctrl.hintRef, ctrl.locked, ctrl.paused, ctrl.timer, deck, detail, idx, skipped, solved]);

  const start = useCallback(() => {
    const chosen = smartPick(pool, rounds, (w) => baseWord(w.word));
    if (chosen.length < 3) { toast.error("واژه قابل بازی در این محدوده پیدا نشد"); return; }
    if (ctrl.timer.current !== undefined) window.clearTimeout(ctrl.timer.current);
    ctrl.locked.current = false; ctrl.secsRef.current = 0;
    setDeck(chosen); setIdx(0); setSolved(0); setSkipped(0); setHinted(0);
    setRoundScore(0); setDetail([]); ctrl.setSecs(0); setIsRecord(false);
    setReveal(null); setLiveMsg(""); ctrl.hintRef.current.reset();
    loadWord(chosen[0]!); ctrl.resume(); ctrl.setExitAsk(false);
    ctrl.sessionRef.current = createGameSession({ game: GAME_KEY, level: scope });
    ctrl.sessionRef.current.start(); playSound("click"); buzz("light"); setPhase("playing");
  }, [ctrl, loadWord, pool, rounds, scope]);

  useEffect(() => {
    if (phase !== "playing" || ctrl.paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === "Enter") return;
      if (e.key === "Backspace") { e.preventDefault(); returnLast(); return; }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const used = new Set(slots.filter((s): s is number => s !== null));
        const tile = tiles.find((t) => !used.has(t.id) && t.letter.toLowerCase() === e.key.toLowerCase());
        if (tile) placeTile(tile.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ctrl.paused, phase, placeTile, returnLast, slots, tiles]);

  return {
    data, phase, setPhase, lesson, setLesson, rounds, setRounds, level, handleLevelChange,
    deck, idx, tiles, slots, undoStack, solved, skipped, hinted, roundScore, detail, secs: ctrl.secs,
    isRecord, pop, reveal, liveMsg, busy, weakCount, hintCost, best,
    paused: ctrl.paused, resume: ctrl.resume, togglePause: ctrl.togglePause,
    exitAsk: ctrl.exitAsk, setExitAsk: ctrl.setExitAsk, muted: ctrl.muted,
    onMuteToggle: ctrl.onMuteToggle, tutorialOpen: ctrl.tutorialOpen,
    handleHelp: ctrl.handleHelp, handleTutorialOpenChange: ctrl.handleTutorialOpenChange,
    hint: ctrl.hint, placeTile, returnAt, returnLast, applyHint, skipWord, start,
    handleExitClick: ctrl.handleExitClick, handleConfirmExit: ctrl.handleConfirmExit,
  };
}
