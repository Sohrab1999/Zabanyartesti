"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { faNum, loadBest, subscribeGameData } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { countWeak, smartPick } from "../kit/smart-pick";
import {
  ALL_LESSONS, baseWord, evaluateLetterGuess, filterCandidatesByLevel, GAME_KEY, hangmanKeyOf,
  LOSS_LOCK_MS, maxWrongForLevel, resolveHangmanLesson, WIN_LOCK_MS, WORD_RE,
  type BestRecord, type DetailRow, type Phase, type WordItem,
} from "./engine";
import { useHangmanControls } from "./use-hangman-controls";

export function useHangmanGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState(ALL_LESSONS);
  const lesson = resolveHangmanLesson(rawLesson, data.vocab.lessons);
  const [count, setCount] = useState(5);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const maxWrong = maxWrongForLevel(level);

  const [deck, setDeck] = useState<WordItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [detail, setDetail] = useState<DetailRow[]>([]);
  const [isRecord, setIsRecord] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const [result, setResult] = useState<boolean | null>(null);

  const usedRef = useRef<string[]>([]);
  const idxRef = useRef(0);
  const guessRef = useRef<(letter: string) => void>(() => {});

  const ctrl = useHangmanControls(
    activeBookId, lesson, count, level, deck.length,
    phase, setPhase, setLiveMsg, setIsRecord, used.length > 0 || detail.length > 0,
  );

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId);
    if (phase !== "setup") setPhase("setup");
    if (deck.length > 0) setDeck([]);
    if (idx !== 0) setIdx(0);
    if (used.length > 0) setUsed([]);
    if (detail.length > 0) setDetail([]);
    if (isRecord) setIsRecord(false);
    if (liveMsg) setLiveMsg("");
    if (result !== null) setResult(null);
    if (rawLesson !== lesson) setLesson(lesson);
    ctrl.setSecs(0);
    ctrl.setPopIdx(null);
    ctrl.setExitAsk(false);
  }

  useEffect(() => {
    usedRef.current = [];
    idxRef.current = 0;
  }, [activeBookId]);

  const changeLevel = useCallback((l: DifficultyKey) => { setLevel(l); saveLevelPref(GAME_KEY, l); }, []);

  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level);
  const bestScore = useSyncExternalStore(
    subscribeGameData,
    () => loadBest<BestRecord>(activeBookId, GAME_KEY, scope)?.score ?? null,
    () => null,
  );

  const eligiblePool = useMemo(() => {
    const pool = lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson);
    return pool.filter((w) => WORD_RE.test(baseWord(w.word)));
  }, [data.vocab, lesson]);
  const weakCount = useMemo(() => countWeak(eligiblePool, hangmanKeyOf), [eligiblePool]);

  const advance = useCallback(
    (nextIdx: number, finalDetail: DetailRow[]) => {
      if (nextIdx >= deck.length) ctrl.finish(finalDetail);
      else {
        setIdx(nextIdx); idxRef.current = nextIdx; usedRef.current = [];
        setUsed([]); setResult(null);
      }
    },
    [ctrl, deck.length],
  );

  const guessLetter = useCallback(
    (raw: string) => {
      const letter = raw.toUpperCase();
      if (!/^[A-Z]$/.test(letter) || ctrl.locked.current || ctrl.paused) return;
      const current = deck[idx];
      if (!current || idxRef.current !== idx || usedRef.current.includes(letter)) return;
      const nextUsed = [...usedRef.current, letter];
      usedRef.current = nextUsed;
      setUsed(nextUsed);

      const ev = evaluateLetterGuess(current.word, nextUsed, letter, maxWrong);
      if (ev.hit) {
        if (ev.solved) {
          setLiveMsg(`درست بود! واژه «${current.word}» کامل شد 🎉`);
          ctrl.locked.current = true;
          playSound("win"); buzz("record"); recordSRS(current.word, true); speak(current.word, { speed });
          const nextDetail = [...detail, { word: current.word, ok: true }];
          const winsCount = nextDetail.filter((d) => d.ok).length;
          globalFeedbackBus.emit({
            kind: winsCount >= 2 ? "on_combo" : "on_correct", tier: "medium",
            scoreDelta: 1, comboCount: winsCount, ...hudFlyCoords(), flashTone: "emerald",
          });
          setDetail(nextDetail); setResult(true);
          ctrl.timer.current = window.setTimeout(() => { ctrl.locked.current = false; advance(idx + 1, nextDetail); }, WIN_LOCK_MS);
        } else {
          setLiveMsg(`حرف ${letter} درست بود — ادامه بده`);
          playSound("correct"); buzz("success");
          globalFeedbackBus.emit({ kind: "on_hit", tier: "small" });
        }
      } else {
        ctrl.popBalloon(ev.livesLeft);
        globalFeedbackBus.emit({ kind: "on_error", tier: ev.lost ? "medium" : "small", flashTone: "rose" });
        ctrl.hintRef.current.recordMistake({ prompt: current.meaning, answer: current.word, chosen: letter });
        if (ev.lost) {
          setLiveMsg(`واژه «${current.word}» بود — به مرور اضافه شد`);
          ctrl.locked.current = true;
          recordSRS(current.word, false);
          const nextDetail = [...detail, { word: current.word, ok: false }];
          setDetail(nextDetail); setResult(false);
          ctrl.timer.current = window.setTimeout(() => { ctrl.locked.current = false; advance(idx + 1, nextDetail); }, LOSS_LOCK_MS);
        } else {
          setLiveMsg(`یک بادکنک ترکید — ${faNum(ev.livesLeft)} جان مانده`);
        }
      }
    },
    [advance, ctrl, deck, detail, idx, maxWrong, speed],
  );

  useEffect(() => { guessRef.current = guessLetter; });
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[a-zA-Z]$/.test(e.key)) guessRef.current(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const start = useCallback(() => {
    const cand = filterCandidatesByLevel(eligiblePool, count, level);
    const chosen = smartPick(cand, count, hangmanKeyOf);
    if (chosen.length < count) {
      toast.error(`واژهٔ کافی برای ${faNum(count)} واژه پیدا نشد — درس دیگری را امتحان کن یا تعداد را کمتر کن`);
      return;
    }
    ctrl.clearRoundTimers(); usedRef.current = []; idxRef.current = 0; stopSpeaking();
    setDeck(chosen.map((w) => ({ word: baseWord(w.word).toUpperCase(), meaning: w.meaning, pos: w.pos, lessonLabel: w.lessonLabel })));
    setIdx(0); setUsed([]); setDetail([]); setResult(null);
    ctrl.setPopIdx(null); ctrl.setSecs(0); ctrl.secsRef.current = 0; setIsRecord(false);
    ctrl.hintRef.current.reset(); ctrl.resume(); ctrl.setExitAsk(false);
    ctrl.sessionRef.current = createGameSession({ game: GAME_KEY, level: scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level) });
    ctrl.sessionRef.current.start();
    setPhase("playing");
  }, [count, ctrl, eligiblePool, lesson, level]);

  return {
    data, phase, setPhase, lesson, setLesson, count, setCount, level, changeLevel, maxWrong,
    deck, idx, used, detail, secs: ctrl.secs, isRecord, liveMsg, result, popIdx: ctrl.popIdx,
    hint: ctrl.hint, paused: ctrl.paused, resume: ctrl.resume, togglePause: ctrl.togglePause,
    exitAsk: ctrl.exitAsk, setExitAsk: ctrl.setExitAsk, muted: ctrl.muted,
    onMuteToggle: ctrl.onMuteToggle, tutorialOpen: ctrl.tutorialOpen,
    handleHelp: ctrl.handleHelp, handleTutorialOpenChange: ctrl.handleTutorialOpenChange,
    weakCount, bestScore, guessLetter, start, handleExitClick: ctrl.handleExitClick,
    handleConfirmExit: ctrl.handleConfirmExit,
  };
}
