"use client";

import { useCallback, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { loadBest, subscribeGameData } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { smartPick } from "../kit/smart-pick";
import {
  ALL_LESSONS, baseWordOf, createSeededRng, dragPathBetween, FINISH_DELAY_MS, GAME_KEY,
  generatePuzzle, pathBetween, resolveWordSearchLesson, seededPickUnique, seededShuffle, SIZE_OPTIONS, todaySeedKey,
  validWordList, WORD_COUNT_OPTIONS, type BestRecord, type Cell, type DragState, type Phase, type Placement, type Puzzle,
} from "./engine";
import { useWordSearchControls } from "./use-wordsearch-controls";

function cellFromPoint(x: number, y: number): Cell | null {
  const key = document.elementFromPoint(x, y)?.closest("[data-cell]")?.getAttribute("data-cell");
  if (!key) return null;
  const [r, c] = key.split(":").map(Number);
  return Number.isFinite(r) && Number.isFinite(c) ? { row: r!, col: c! } : null;
}

export function useWordSearchGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const bid = bookId ?? "vision-one";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(bid);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState(1);
  const lesson = resolveWordSearchLesson(rawLesson, data.vocab.lessons);
  const [wordCount, setWordCount] = useState(6), [size, setSize] = useState(8);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const [dailySeed, setDailySeed] = useState<string | null>(null), [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [clues, setClues] = useState<Placement[]>([]), [found, setFound] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<Cell | null>(null), [drag, setDrag] = useState<DragState | null>(null);
  const [popKeys, setPopKeys] = useState<string[] | null>(null), [wrongKeys, setWrongKeys] = useState<string[] | null>(null);
  const [showWords, setShowWords] = useState(false), [finalSecs, setFinalSecs] = useState<number | null>(null);
  const [isRecord, setIsRecord] = useState(false), [liveMsg, setLiveMsg] = useState(""), [wrongCount, setWrongCount] = useState(0);
  const [missedWords, setMissedWords] = useState<{ front: string; back: string }[]>([]);
  const [hintTargetBase, setHintTargetBase] = useState<string | null>(null), [hintTier, setHintTier] = useState<number>(0);
  const activePointerRef = useRef<number | null>(null), capturedRef = useRef(false), suppressClickUntilRef = useRef(0);

  if (scopedBookId !== bid) {
    setScopedBookId(bid); setPhase("setup"); setLesson((prev) => resolveWordSearchLesson(prev, data.vocab.lessons));
    setDailySeed(null); setPuzzle(null); setClues([]); setFound(new Set()); setSel(null); setPopKeys(null);
    setWrongKeys(null); setShowWords(false); setFinalSecs(null); setIsRecord(false); setLiveMsg("");
    setWrongCount(0); setMissedWords([]); setDrag(null); setHintTargetBase(null); setHintTier(0);
  }

  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${wordCount}`, level);
  const ctrl = useWordSearchControls(bid, lesson, scope, level, puzzle, phase, setPhase, setLiveMsg, setFinalSecs, setIsRecord, found.size > 0 || sel !== null);
  const handleLevelChange = useCallback((lv: DifficultyKey) => {
    setLevel(lv); saveLevelPref(GAME_KEY, lv);
    if (lv === "easy") { setWordCount((n) => Math.min(n, WORD_COUNT_OPTIONS[0]!)); setSize((n) => Math.min(n, SIZE_OPTIONS[0]!)); }
    else if (lv === "hard") { setWordCount((n) => Math.max(n, WORD_COUNT_OPTIONS[WORD_COUNT_OPTIONS.length - 1]!)); setSize((n) => Math.max(n, SIZE_OPTIONS[SIZE_OPTIONS.length - 1]!)); }
  }, []);
  const candidates = useMemo(() => validWordList(lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)), [data.vocab, lesson]);
  const allValidCount = useMemo(() => validWordList(data.vocab.all).length, [data.vocab]);
  const best = useSyncExternalStore(subscribeGameData, () => { const b = loadBest<BestRecord>(bid, GAME_KEY, scope); return b && typeof b.time === "number" ? b.time : null; }, () => null);

  const hintTarget = useMemo<Placement | null>(
    () => (!puzzle || !hintTargetBase || found.has(hintTargetBase) ? null : puzzle.placements.find((p) => p.base === hintTargetBase) ?? null),
    [puzzle, hintTargetBase, found],
  );
  const hintHighlightKeys = useMemo(() => {
    const s = new Set<string>();
    if (hintTarget && hintTier >= 3) for (const [r, c] of hintTier >= 4 ? hintTarget.cells : [hintTarget.cells[0]!]) s.add(`${r}:${c}`);
    return s;
  }, [hintTarget, hintTier]);

  const triggerProgressiveHint = useCallback(() => {
    if (!puzzle) return;
    const unfound = clues.filter((p) => !found.has(p.base));
    if (unfound.length === 0) return;
    playSound("click"); buzz("light");
    if (!hintTarget || hintTier >= 4) {
      const nextTarget = unfound.find((p) => p.base !== hintTarget?.base) ?? unfound[0]!;
      setHintTargetBase(nextTarget.base); setHintTier(1);
    } else setHintTier((t) => Math.min(4, t + 1));
  }, [puzzle, clues, found, hintTarget, hintTier]);

  const start = useCallback((seedOverride?: string) => {
    const fitting = candidates.filter((w) => baseWordOf(w.word).length <= size);
    const pool = fitting.length >= wordCount ? fitting : candidates, rng = createSeededRng(seedOverride);
    const picked = seedOverride ? seededPickUnique(pool, wordCount, (w) => baseWordOf(w.word), rng) : smartPick(pool, wordCount, (w) => baseWordOf(w.word));
    const chosen = picked.map((w) => ({ base: baseWordOf(w.word), raw: w.word, meaning: w.meaning }));
    if (chosen.length < 4) { toast.error("واژهٔ قابل‌شکار کافی در این محدوده نیست — درس دیگری را امتحان کن"); return; }
    const p = generatePuzzle(chosen, size, rng);
    if (p.placements.length < 4) { toast.error("جدول با این تنظیمات ساخته نشد — اندازهٔ جدول یا درس را عوض کن"); return; }
    ctrl.clearRoundTimers(); setDailySeed(seedOverride ?? null);
    setPuzzle(p); setClues(seededShuffle(p.placements, rng)); setFound(new Set());
    setSel(null); setPopKeys(null); setWrongKeys(null); setShowWords(false);
    setHintTargetBase(null); setHintTier(0); ctrl.setSecs(0); ctrl.secsRef.current = 0;
    setFinalSecs(null); setIsRecord(false); setLiveMsg(seedOverride ? "شکار روزانهٔ امروز آماده شد 📅" : "");
    setWrongCount(0); setMissedWords([]); ctrl.hintRef.current.reset(); setDrag(null);
    activePointerRef.current = null; capturedRef.current = false; suppressClickUntilRef.current = 0;
    ctrl.endedAtRef.current = 0; ctrl.startedAtRef.current = Date.now();
    ctrl.resume(); ctrl.setExitAsk(false);
    ctrl.sessionRef.current = createGameSession({ game: GAME_KEY, level: scope });
    ctrl.sessionRef.current.start(); setPhase("playing");
  }, [candidates, ctrl, scope, size, wordCount]);

  const startDaily = useCallback(() => start(todaySeedKey(`${bid}:wordsearch:${lesson}:${wordCount}:${size}`)), [start, bid, lesson, wordCount, size]);

  const confirmPath = useCallback((cells: Cell[], viaDrag: boolean) => {
    if (!puzzle || ctrl.paused || found.size >= puzzle.placements.length) return;
    if (ctrl.shakeTimer.current) { clearTimeout(ctrl.shakeTimer.current); ctrl.shakeTimer.current = null; setWrongKeys(null); }
    const str = cells.map((k) => puzzle.grid[k.row]![k.col]).join(""), rev = [...str].reverse().join("");
    const hit = puzzle.placements.find((p) => !found.has(p.base) && (p.base === str || p.base === rev));
    if (hit) {
      const next = new Set(found); next.add(hit.base);
      const isLast = next.size >= puzzle.placements.length, mid = cells[Math.floor(cells.length / 2)] ?? cells[0]!;
      setFound(next); setSel(null);
      if (hintTargetBase === hit.base) { setHintTargetBase(null); setHintTier(0); }
      setPopKeys(cells.map((k) => `${k.row}:${k.col}`));
      if (ctrl.popTimer.current) clearTimeout(ctrl.popTimer.current);
      ctrl.popTimer.current = setTimeout(() => setPopKeys(null), 500);
      recordSRS(hit.raw, true); speak(hit.base.toLowerCase(), { speed });
      globalFeedbackBus.emit({
        kind: isLast ? "on_victory" : next.size >= 2 ? "on_combo" : "on_correct", tier: isLast ? "large" : "medium",
        scoreDelta: 1, comboCount: next.size, ...hudFlyCoords(`[data-cell="${mid.row}:${mid.col}"]`), flashTone: "emerald",
      });
      if (isLast) {
        playSound("win"); buzz("record"); setLiveMsg(`«${hit.base}» پیدا شد — همه شکار شدند! 🎉`);
        ctrl.endedAtRef.current = Date.now();
        if (ctrl.finishTimer.current) clearTimeout(ctrl.finishTimer.current);
        ctrl.finishTimer.current = setTimeout(() => ctrl.finish(next.size), FINISH_DELAY_MS);
      } else { playSound("correct"); buzz("success"); setLiveMsg(`«${hit.base}» پیدا شد! 🎉`); }
      return;
    }
    playSound("wrong"); buzz("error"); globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
    setWrongCount((n) => n + 1);
    setLiveMsg(viaDrag ? `انتخاب: ${str} — این واژه در فهرست نیست` : `«${str}» در فهرست واژه‌ها نیست — دوباره تلاش کن`);
    const guess = [str, rev].find((s) => s.length >= 3), target = guess ? puzzle.placements.find((p) => !found.has(p.base) && p.base.includes(guess)) : undefined;
    if (target) setMissedWords((prev) => (prev.some((m) => m.front === target.raw) ? prev : [...prev, { front: target.raw, back: target.meaning }]));
    ctrl.hintRef.current.recordMistake({ prompt: target?.meaning, answer: target?.raw, chosen: str.slice(0, 160) });
    setWrongKeys([`${cells[0]!.row}:${cells[0]!.col}`, `${cells[cells.length - 1]!.row}:${cells[cells.length - 1]!.col}`]);
    setSel(null); ctrl.shakeTimer.current = setTimeout(() => setWrongKeys(null), 600);
  }, [ctrl, found, hintTargetBase, puzzle, speed]);

  const onCellClick = useCallback((row: number, col: number) => {
    if (Date.now() < suppressClickUntilRef.current || !puzzle || ctrl.paused || found.size >= puzzle.placements.length) return;
    if (!sel) { setSel({ row, col }); return; }
    if (sel.row === row && sel.col === col) { setSel(null); return; }
    const cells = pathBetween(sel, { row, col });
    if (!cells) setSel({ row, col }); else confirmPath(cells, false);
  }, [confirmPath, ctrl.paused, found.size, puzzle, sel]);

  const onCellPointerDown = useCallback((row: number, col: number, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (ctrl.paused || !puzzle || found.size >= puzzle.placements.length) return;
    activePointerRef.current = e.pointerId; capturedRef.current = false; suppressClickUntilRef.current = 0;
    playSound("click"); buzz("light"); setDrag({ from: { row, col }, to: { row, col } });
  }, [ctrl.paused, found.size, puzzle]);

  const onGridPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag || activePointerRef.current !== e.pointerId) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell || (cell.row === drag.to.row && cell.col === drag.to.col)) return;
    if (!capturedRef.current) { try { e.currentTarget.setPointerCapture(e.pointerId); capturedRef.current = true; } catch { /* noop */ } }
    setDrag((d) => (d ? { ...d, to: cell } : d));
  }, [drag]);

  const endDrag = useCallback((e: ReactPointerEvent<HTMLDivElement>, mode: "confirm" | "cancel") => {
    if (!drag || activePointerRef.current !== e.pointerId) return;
    const { from, to } = drag; activePointerRef.current = null;
    if (capturedRef.current) { try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ } capturedRef.current = false; }
    setDrag(null);
    if (mode === "confirm" && (from.row !== to.row || from.col !== to.col)) {
      suppressClickUntilRef.current = Date.now() + 600; confirmPath(dragPathBetween(from, to, size), true);
    }
  }, [confirmPath, drag, size]);

  return {
    data, phase, setPhase, lesson, setLesson, wordCount, setWordCount, size, setSize, level, handleLevelChange,
    dailySeed, puzzle, clues, found, sel, popKeys, wrongKeys, showWords, setShowWords, secs: ctrl.secs, finalSecs,
    isRecord, liveMsg, wrongCount, missedWords, drag, hintTarget, hintTier, hintHighlightKeys, triggerProgressiveHint,
    hint: ctrl.hint, paused: ctrl.paused, resume: ctrl.resume, togglePause: ctrl.togglePause, exitAsk: ctrl.exitAsk,
    setExitAsk: ctrl.setExitAsk, muted: ctrl.muted, onMuteToggle: ctrl.onMuteToggle, tutorialOpen: ctrl.tutorialOpen,
    handleHelp: ctrl.handleHelp, handleTutorialOpenChange: ctrl.handleTutorialOpenChange, candidates, allValidCount,
    best, start: () => start(), startDaily, onCellClick, onCellPointerDown, onGridPointerMove, endDrag,
    handleExitClick: ctrl.handleExitClick, handleConfirmExit: ctrl.handleConfirmExit,
  };
}
