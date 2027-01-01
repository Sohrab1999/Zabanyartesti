"use client";

import {
  useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { ensureWordAtlasIndex, getWordAtlasIndexVersion, subscribeWordAtlasIndex } from "@/lib/word-atlas/resolver";
import { faNum, loadBest, shuffle, subscribeGameData } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { countWeak, smartPick } from "../kit/smart-pick";
import {
  ALL_LESSONS, buildMemoryDeck, describeCardFace, EASY_PAIR_CAP, filterUniqueMeaningVocab,
  filterVisualVocabPool, GAME_KEY, HARD_PAIR_MIN, MATCH_LOCK_MS, resolveMemoryGridNav,
  resolveMemoryLesson, WRONG_LOCK_MS, type BestRecord, type CardItem, type MatchMode, type Phase,
} from "./engine";
import { useMemoryControls } from "./use-memory-controls";
import { useMemoryPowerHand } from "./use-memory-power-hand";

export function useMemoryGame() {
  const data = useBookData(), activeBookId: string = useBook().bookId ?? "";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup"), [rawLesson, setLesson] = useState(1), [pairCount, setPairCount] = useState(6);
  const lesson = resolveMemoryLesson(rawLesson, data.vocab.lessons);
  const [matchMode, setMatchMode] = useState<MatchMode>("en-fa");
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const [cards, setCards] = useState<CardItem[]>([]), [openIds, setOpenIds] = useState<number[]>([]);
  const [matchedIds, setMatchedIds] = useState<Set<number>>(new Set()), [wrongIds, setWrongIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0), [isRecord, setIsRecord] = useState(false);
  const [missedWords, setMissedWords] = useState<{ front: string; back: string }[]>([]);
  const [liveMsg, setLiveMsg] = useState(""), [focusIdx, setFocusIdx] = useState<number | null>(null);
  const streakRef = useRef(0), lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearLockTimer = useCallback(() => {
    if (lockTimerRef.current) { clearTimeout(lockTimerRef.current); lockTimerRef.current = null; }
  }, []);

  const atlasVersion = useSyncExternalStore(subscribeWordAtlasIndex, getWordAtlasIndexVersion, () => 0);
  useEffect(() => { void ensureWordAtlasIndex(); }, []);

  const baseScope = `${lesson === ALL_LESSONS ? "all" : lesson}:${pairCount}${matchMode === "en-img" ? ":img" : ""}`;
  const scope = scopeWithLevel(baseScope, level);
  const hasProgress = moves > 0 || openIds.length > 0 || matchedIds.size > 0;
  const ctrl = useMemoryControls(activeBookId, lesson, pairCount, scope, level, phase, setPhase, setLiveMsg, setIsRecord, hasProgress);
  const power = useMemoryPowerHand({ phase, paused: ctrl.paused, cards, matchedIds, frozenUntilRef: ctrl.frozenUntilRef, setMoves, setLiveMsg });

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setCards([]); setOpenIds([]);
    setMatchedIds(new Set()); setWrongIds([]); setMoves(0); setIsRecord(false);
    setMissedWords([]); setLiveMsg(""); setFocusIdx(null);
    if (rawLesson !== lesson) setLesson(lesson);
    ctrl.setSecs(0); ctrl.setExitAsk(false);
  }

  useEffect(() => { streakRef.current = 0; clearLockTimer(); }, [activeBookId, clearLockTimer]);
  useEffect(() => () => clearLockTimer(), [clearLockTimer]);

  const handleLevelChange = useCallback((lv: DifficultyKey) => {
    setLevel(lv); saveLevelPref(GAME_KEY, lv);
    if (lv === "easy") setPairCount((p) => Math.min(p, EASY_PAIR_CAP));
    else if (lv === "hard") setPairCount((p) => Math.max(p, HARD_PAIR_MIN));
  }, []);

  const setupPool = useMemo(
    () => filterUniqueMeaningVocab(lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)),
    [data.vocab, lesson],
  );

  const visualPool = useMemo(() => (atlasVersion >= 0 ? filterVisualVocabPool(setupPool) : []), [setupPool, atlasVersion]);
  const activePool = matchMode === "en-img" && visualPool.length >= pairCount ? visualPool : setupPool;
  const weakCount = useMemo(() => countWeak(activePool, (w) => w.word), [activePool]);
  const bestRaw = useSyncExternalStore(
    subscribeGameData,
    () => { const b = loadBest<BestRecord>(activeBookId, GAME_KEY, scope); return b ? JSON.stringify(b) : null; },
    () => null,
  );
  const best = useMemo<BestRecord | null>(() => (bestRaw ? (JSON.parse(bestRaw) as BestRecord) : null), [bestRaw]);

  const start = useCallback(() => {
    const chosen = smartPick(activePool, pairCount, (w) => w.word);
    if (chosen.length < pairCount) {
      toast.error(`واژه کافی برای ${faNum(pairCount)} جفت پیدا نشد — درس دیگری را امتحان کن یا تعداد جفت را کمتر کن`);
      return;
    }
    clearLockTimer();
    setCards(shuffle(buildMemoryDeck(chosen, matchMode)));
    setOpenIds([]); setMatchedIds(new Set()); setWrongIds([]);
    setMoves(0); ctrl.setSecs(0); ctrl.secsRef.current = 0; streakRef.current = 0;
    setIsRecord(false); setMissedWords([]); ctrl.hintRef.current.reset(); ctrl.busy.current = false;
    setFocusIdx(null); ctrl.resume(); ctrl.setExitAsk(false); power.resetPowerHand();
    ctrl.sessionRef.current = createGameSession({ game: GAME_KEY, level: scope });
    ctrl.sessionRef.current.start();
    setPhase("playing");
  }, [activePool, clearLockTimer, ctrl, matchMode, pairCount, power, scope]);

  const handleCardClick = useCallback(
    (card: CardItem) => {
      if (ctrl.busy.current || ctrl.paused || matchedIds.has(card.id) || openIds.includes(card.id)) return;
      if (openIds.length === 0) { playSound("click"); buzz("light"); setOpenIds([card.id]); return; }
      const first = cards.find((c) => c.id === openIds[0]);
      if (!first) { setOpenIds([card.id]); return; }
      const finalMoves = moves + 1;
      setMoves(finalMoves); setOpenIds([first.id, card.id]); ctrl.busy.current = true;

      if (first.side !== card.side && first.word === card.word) {
        streakRef.current += 1;
        const curStreak = streakRef.current;
        power.onMatchGainEnergy(curStreak);
        setLiveMsg(`«${first.word}» جفت شد — درست بود! 🎉`);
        recordSRS(first.word, true); speak(first.word, { speed });
        playSound("correct"); buzz("success");
        globalFeedbackBus.emit({
          kind: curStreak >= 2 ? "on_combo" : "on_correct",
          tier: curStreak >= 2 ? "medium" : "small",
          scoreDelta: 1, comboCount: curStreak,
          ...hudFlyCoords(`[data-card-id="${card.id}"]`), flashTone: "emerald",
        });
        const willFinish = matchedIds.size + 2 >= cards.length;
        clearLockTimer();
        lockTimerRef.current = setTimeout(() => {
          lockTimerRef.current = null;
          setMatchedIds((prev) => { const next = new Set(prev); next.add(first.id); next.add(card.id); return next; });
          setOpenIds([]); ctrl.busy.current = false;
          if (willFinish) ctrl.finish(finalMoves, ctrl.secsRef.current);
        }, MATCH_LOCK_MS);
      } else {
        const shieldSaved = power.consumeComboShield();
        if (!shieldSaved) streakRef.current = 0;
        setWrongIds([first.id, card.id]);
        setLiveMsg(shieldSaved ? "🛡️ سپر کمبو فعال شد — زنجیرهٔ کمبو حفظ شد!" : "جفت غلط — کارت‌ها بسته می‌شوند، دوباره تلاش کن");
        playSound("wrong"); buzz("error");
        globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
        ctrl.hintRef.current.recordMistake({
          prompt: first.meaning, answer: first.word,
          chosen: (card.side === "en" ? card.word : card.meaning).slice(0, 160),
        });
        setMissedWords((prev) => prev.some((m) => m.front === first.word) ? prev : [...prev, { front: first.word, back: first.meaning }]);
        clearLockTimer();
        lockTimerRef.current = setTimeout(() => { lockTimerRef.current = null; setWrongIds([]); setOpenIds([]); ctrl.busy.current = false; }, WRONG_LOCK_MS);
      }
    },
    [cards, clearLockTimer, ctrl, matchedIds, moves, openIds, power, speed],
  );

  const handleGridKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (ctrl.paused || cards.length === 0) return;
      const key = e.key;
      if (key === "1" || key === "2") { e.preventDefault(); power.playCardAt(key === "1" ? 0 : 1); return; }
      if (key === "Enter" || key === " ") {
        e.preventDefault();
        if (focusIdx === null) return;
        const card = cards[focusIdx];
        if (!card) return;
        if (!ctrl.busy.current && !matchedIds.has(card.id) && !openIds.includes(card.id)) {
          setLiveMsg(`کارت شمارهٔ ${faNum(focusIdx + 1)} — ${describeCardFace(card)}`);
        }
        handleCardClick(card); return;
      }
      if (!key.startsWith("Arrow")) return;
      e.preventDefault();
      if (focusIdx === null) { setFocusIdx(0); setLiveMsg(`کارت شمارهٔ ${faNum(1)}`); return; }
      const next = resolveMemoryGridNav(focusIdx, cards.length, key);
      if (next === focusIdx) return;
      setFocusIdx(next);
      const dest = cards[next]!;
      const destMatched = matchedIds.has(dest.id);
      const revealed = destMatched || openIds.includes(dest.id);
      setLiveMsg(`کارت شمارهٔ ${faNum(next + 1)}${revealed ? ` — ${describeCardFace(dest)}${destMatched ? " — جفت شد" : ""}` : ""}`);
    },
    [cards, ctrl.busy, ctrl.paused, focusIdx, handleCardClick, matchedIds, openIds, power],
  );

  return {
    data, phase, setPhase, lesson, setLesson, pairCount, setPairCount, matchMode, setMatchMode,
    visualCount: visualPool.length, level, handleLevelChange,
    cards, openIds, matchedIds, wrongIds, moves, secs: ctrl.secs, isRecord, missedWords,
    liveMsg, focusIdx, setFocusIdx, weakCount, best, power,
    paused: ctrl.paused, resume: ctrl.resume, togglePause: ctrl.togglePause,
    exitAsk: ctrl.exitAsk, setExitAsk: ctrl.setExitAsk, hint: ctrl.hint,
    muted: ctrl.muted, onMuteToggle: ctrl.onMuteToggle, tutorialOpen: ctrl.tutorialOpen,
    handleHelp: ctrl.handleHelp, handleTutorialOpenChange: ctrl.handleTutorialOpenChange,
    start, handleCardClick, handleGridKeyDown, handleExitClick: ctrl.handleExitClick,
    handleConfirmExit: ctrl.handleConfirmExit,
  };
}
