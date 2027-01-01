"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { faNum, loadBest, subscribeGameData } from "../shared";
import { playComboSound, playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { LEVEL_KNOBS, loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { countWeak, smartPick } from "../kit/smart-pick";
import {
  ALL_LESSONS, buildPool, countPrefixLocks, findHintTileId, GAME_KEY, isSolved, makeScrambledTiles,
  resolveSentenceLesson, selectPoolInfo, sentenceKeyOf, SKIP_LOCK_MS, SOLVE_LOCK_MS, swapSlots,
  type BestRec, type Phase, type SentenceItem, type Tile,
} from "./engine";
import { useSentenceControls } from "./use-sentence-controls";

export function useSentenceGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";
  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const lesson = resolveSentenceLesson(rawLesson, data.vocab.lessons);
  const [count, setCount] = useState<number>(5);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const hintCostScale = LEVEL_KNOBS[level].hintCostScale;
  const [deck, setDeck] = useState<SentenceItem[]>([]), [idx, setIdx] = useState(0);
  const [tiles, setTiles] = useState<Tile[]>([]), [slots, setSlots] = useState<(number | null)[]>([]);
  const [solved, setSolved] = useState(0), [skipped, setSkipped] = useState(0), [hinted, setHinted] = useState(0);
  const [pop, setPop] = useState(false), [busy, setBusy] = useState(false), [isRecord, setIsRecord] = useState(false);
  const [liveMsg, setLiveMsg] = useState(""), [activeSlot, setActiveSlot] = useState(0);
  const [missedWords, setMissedWords] = useState<{ front: string; back: string }[]>([]);
  const latestRef = useRef({ returnLast: () => {} });
  const { speed } = useVoiceSpeed();

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setLesson((prev) => resolveSentenceLesson(prev, data.vocab.lessons));
    setDeck([]); setIdx(0); setTiles([]); setSlots([]); setSolved(0); setSkipped(0); setHinted(0);
    setPop(false); setBusy(false); setIsRecord(false); setLiveMsg(""); setMissedWords([]); setActiveSlot(0);
  }

  const ctrl = useSentenceControls(activeBookId, lesson, count, level, hintCostScale, deck.length, phase, setPhase, setLiveMsg, setIsRecord, solved + skipped > 0 || slots.some((s) => s !== null));
  const changeLevel = useCallback((l: DifficultyKey) => { setLevel(l); saveLevelPref(GAME_KEY, l); }, []);
  const poolInfo = useMemo(() => selectPoolInfo(data, lesson), [data, lesson]);
  const allPoolCount = useMemo(() => buildPool(data, ALL_LESSONS).length, [data]);
  const weakCount = useMemo(() => countWeak(poolInfo.pool, sentenceKeyOf), [poolInfo.pool]);
  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level);
  const bestTime = useSyncExternalStore(subscribeGameData, () => loadBest<BestRec>(activeBookId, GAME_KEY, scope)?.time ?? null, () => null);
  const prefixLockCount = useMemo(() => countPrefixLocks(slots, tiles, deck[idx]?.words ?? []), [deck, idx, slots, tiles]);

  const loadSentence = useCallback((item: SentenceItem) => {
    setTiles(makeScrambledTiles(item.words)); setSlots(new Array<number | null>(item.words.length).fill(null)); setActiveSlot(0); setPop(false); setBusy(false);
  }, []);

  const advance = useCallback((nextIdx: number, nextSolved: number, nextSkipped: number, nextHinted: number) => {
    if (nextIdx >= deck.length) ctrl.finish(nextSolved, nextSkipped, nextHinted);
    else { setIdx(nextIdx); loadSentence(deck[nextIdx]!); }
  }, [ctrl, deck, loadSentence]);

  const triggerSolve = useCallback((cur: SentenceItem, nextSolved: number) => {
    ctrl.lockRef.current = true; setBusy(true); setPop(true);
    setLiveMsg(`آفرین! جملهٔ ${faNum(idx + 1)} کامل شد: ${cur.en}`);
    playSound("win"); buzz("record"); recordSRS(cur.en, true); speak(cur.en, { speed });
    globalFeedbackBus.emit({ kind: nextSolved >= 2 ? "on_combo" : "on_correct", tier: "medium", scoreDelta: 1, comboCount: nextSolved, ...hudFlyCoords(), flashTone: "emerald" });
    setSolved(nextSolved);
    ctrl.timerRef.current = window.setTimeout(() => { ctrl.lockRef.current = false; advance(idx + 1, nextSolved, skipped, hinted); }, SOLVE_LOCK_MS);
  }, [advance, ctrl.lockRef, ctrl.timerRef, hinted, idx, skipped, speed]);

  const placeTile = useCallback((tileId: number) => {
    const cur = deck[idx], emptyIdx = slots.findIndex((s) => s === null);
    if (ctrl.lockRef.current || busy || ctrl.paused || !cur || slots.includes(tileId) || emptyIdx === -1) return;
    const next = [...slots]; next[emptyIdx] = tileId; setSlots(next); setActiveSlot(emptyIdx);
    const picked = tiles.find((t) => t.id === tileId);
    if (picked && picked.word !== cur.words[emptyIdx]) ctrl.hintRef.current.recordMistake({ prompt: cur.fa, answer: cur.en, chosen: picked.word });
    if (isSolved(next, tiles, cur.words)) triggerSolve(cur, solved + 1);
    else if (next.every((s) => s !== null)) {
      playSound("wrong"); buzz("error"); globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
      setLiveMsg("ترتیب واژه‌ها هنوز درست نیست — جابه‌جا کن یا از راهنما کمک بگیر");
    } else {
      const locks = countPrefixLocks(next, tiles, cur.words);
      if (locks > emptyIdx) playComboSound(emptyIdx + 1); else playSound("click");
      buzz("light"); globalFeedbackBus.emit({ kind: "on_hit", tier: "small" });
    }
  }, [busy, ctrl.hintRef, ctrl.lockRef, ctrl.paused, deck, idx, slots, solved, tiles, triggerSolve]);

  const returnAt = useCallback((slotIdx: number) => {
    if (ctrl.lockRef.current || busy || ctrl.paused || slots[slotIdx] === null) return;
    playSound("click"); buzz("light");
    const next = [...slots]; next[slotIdx] = null; setSlots(next);
  }, [busy, ctrl.lockRef, ctrl.paused, slots]);

  const returnLast = useCallback(() => {
    if (ctrl.lockRef.current || busy || ctrl.paused) return;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i] !== null) { const next = [...slots]; next[i] = null; setSlots(next); return; }
    }
  }, [busy, ctrl.lockRef, ctrl.paused, slots]);

  const handleRowKeyDown = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    const cur = deck[idx];
    if (ctrl.lockRef.current || busy || ctrl.paused || !cur || slots.length === 0) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const dir: -1 | 1 = e.key === "ArrowLeft" ? -1 : 1, nextIdx = activeSlot + dir;
      const swapped = nextIdx >= 0 && nextIdx < slots.length ? swapSlots(slots, activeSlot, dir) : null;
      if (nextIdx >= 0 && nextIdx < slots.length) setActiveSlot(nextIdx);
      if (!swapped) return;
      setSlots(swapped);
      const w = tiles.find((t) => t.id === swapped[nextIdx])?.word ?? "";
      if (isSolved(swapped, tiles, cur.words)) triggerSolve(cur, solved + 1);
      else { playSound("click"); buzz("light"); setLiveMsg(`واژه ${w} به جایگاه ${faNum(nextIdx + 1)} منتقل شد`); }
    } else if ((e.key === "Enter" || e.key === " ") && slots[activeSlot] !== null) {
      e.preventDefault();
      const w = tiles.find((t) => t.id === slots[activeSlot])?.word ?? "";
      returnAt(activeSlot); setLiveMsg(`واژه ${w} به استخر برگشت`);
    }
  }, [activeSlot, busy, ctrl.lockRef, ctrl.paused, deck, idx, returnAt, slots, solved, tiles, triggerSolve]);

  useEffect(() => { latestRef.current = { returnLast }; });
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Backspace" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement | null)?.tagName ?? "")) {
        e.preventDefault(); latestRef.current.returnLast();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const clearAll = useCallback(() => {
    if (ctrl.lockRef.current || busy || ctrl.paused || !deck[idx]) return;
    playSound("click"); buzz("light"); setSlots(new Array<number | null>(deck[idx]!.words.length).fill(null)); setActiveSlot(0);
  }, [busy, ctrl.lockRef, ctrl.paused, deck, idx]);

  const applyHint = useCallback(() => {
    if (ctrl.lockRef.current || busy || ctrl.paused || !deck[idx]) return;
    const cur = deck[idx]!;
    const targetIdx = slots.findIndex((id, i) => id === null || tiles.find((x) => x.id === id)?.word !== cur.words[i]);
    const tileId = targetIdx === -1 ? null : findHintTileId(slots, tiles, cur.words, targetIdx);
    if (targetIdx === -1 || tileId === null) return;
    const next = slots.map((id, i) => (i < targetIdx ? id : i === targetIdx ? tileId : null));
    setSlots(next); setActiveSlot(targetIdx); setHinted((h) => h + 1);
    if (isSolved(next, tiles, cur.words)) triggerSolve(cur, solved + 1);
    else { playSound("correct"); buzz("light"); setLiveMsg(`راهنما: واژهٔ ${faNum(targetIdx + 1)} قرار گرفت`); }
  }, [busy, ctrl.lockRef, ctrl.paused, deck, idx, slots, solved, tiles, triggerSolve]);

  const skipSentence = useCallback(() => {
    if (ctrl.lockRef.current || busy || ctrl.paused || !deck[idx]) return;
    const cur = deck[idx]!;
    ctrl.lockRef.current = true; setBusy(true); playSound("wrong"); buzz("error"); recordSRS(cur.en, false);
    globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
    const nextSkipped = skipped + 1; setSkipped(nextSkipped);
    setMissedWords((prev) => (prev.some((m) => m.front === cur.en) ? prev : [...prev, { front: cur.en, back: cur.fa }]));
    setLiveMsg(`جملهٔ ${faNum(idx + 1)} رد شد و به مرور اضافه شد`); toast("به مرور هوشمند اضافه شد تا بعداً تمرین کنی");
    ctrl.timerRef.current = window.setTimeout(() => { ctrl.lockRef.current = false; advance(idx + 1, solved, nextSkipped, hinted); }, SKIP_LOCK_MS);
  }, [advance, busy, ctrl.lockRef, ctrl.paused, ctrl.timerRef, deck, hinted, idx, skipped, solved]);

  const start = useCallback(() => {
    const avail = poolInfo.pool;
    if (avail.length === 0) { toast.error("جمله‌ای در این درس پیدا نشد — «کل کتاب» را امتحان کن"); return; }
    const target = Math.min(count, avail.length);
    let cand = avail;
    if (avail.length > target && level !== "normal") {
      const avg = avail.reduce((s, x) => s + x.words.length, 0) / Math.max(1, avail.length);
      const byLen = level === "hard" ? avail.filter((x) => x.words.length >= avg) : avail.filter((x) => x.words.length <= avg);
      if (byLen.length >= target) cand = byLen;
    }
    const chosen = smartPick(cand, target, sentenceKeyOf);
    ctrl.clearTimers(); stopSpeaking(); setDeck(chosen); setIdx(0); setSolved(0); setSkipped(0); setHinted(0);
    ctrl.setSecs(0); ctrl.secsRef.current = 0; setIsRecord(false); setLiveMsg(""); setMissedWords([]);
    ctrl.hintRef.current.reset(); loadSentence(chosen[0]!); ctrl.resume(); ctrl.setExitAsk(false);
    ctrl.sessionRef.current = createGameSession({ game: GAME_KEY, level: scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level) });
    ctrl.sessionRef.current.start(); setPhase("playing");
  }, [count, ctrl, lesson, level, loadSentence, poolInfo.pool]);

  return {
    data, phase, setPhase, lesson, setLesson, count, setCount, level, changeLevel, deck, idx, tiles, slots, prefixLockCount,
    solved, skipped, secs: ctrl.secs, pop, busy, isRecord, liveMsg, missedWords, activeSlot, setActiveSlot, hint: ctrl.hint,
    paused: ctrl.paused, resume: ctrl.resume, togglePause: ctrl.togglePause, exitAsk: ctrl.exitAsk, setExitAsk: ctrl.setExitAsk,
    muted: ctrl.muted, onMuteToggle: ctrl.onMuteToggle, tutorialOpen: ctrl.tutorialOpen, handleHelp: ctrl.handleHelp,
    handleTutorialOpenChange: ctrl.handleTutorialOpenChange, poolInfo, allPoolCount, weakCount, bestTime, placeTile, returnAt,
    handleRowKeyDown, clearAll, applyHint, skipSentence, start, handleExitClick: ctrl.handleExitClick, handleConfirmExit: ctrl.handleConfirmExit,
  };
}
