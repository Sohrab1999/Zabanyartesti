"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { VocabEntry } from "@/data/types";
import { useBook, useBookData } from "@/lib/book-context";
import { recordStudySession } from "@/lib/goal-store";
import { clearPracticeIntent, usePracticeIntent } from "@/lib/practice-intent";
import { speak, stopSpeaking } from "@/lib/speak";
import { recordSRS } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { touchStreak } from "@/lib/streak-store";
import { useVoiceSpeed } from "@/lib/voice-store";
import { emitRecord } from "@/lib/xp-store";
import { playSound } from "../kit/sound-engine";
import { bumpPlays, notifyGameData, saveAttempt, shuffle, subscribeGameData } from "../shared";

export const ALL_LESSONS = -1;
export type MatchPhase = "setup" | "playing" | "done";
export type MatchSide = "en" | "fa";
export interface MatchSelection { side: MatchSide; word: string; }

export function bestKey(pairs: number, bookId?: string | null): string {
  const norm = (bookId || "vision-one").trim().toLowerCase();
  return norm === "vision-one" ? `visionone:match-best:${pairs}` : `visionone:match-best:${norm}:${pairs}`;
}

function pickUniquePairs(pool: VocabEntry[], count: number): VocabEntry[] {
  const seenW = new Set<string>();
  const seenM = new Set<string>();
  const candidates = pool.filter((w) => {
    if (seenW.has(w.word) || seenM.has(w.meaning)) return false;
    seenW.add(w.word); seenM.add(w.meaning);
    return true;
  });
  return shuffle(candidates).slice(0, Math.min(count, candidates.length));
}

export function useMatchGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const intent = usePracticeIntent();
  const starred = useStarredWords();
  const { speed } = useVoiceSpeed();

  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [handledNonce, setHandledNonce] = useState<number>(intent.tab === "match" ? intent.nonce : 0);
  const [phaseRaw, setPhase] = useState<MatchPhase>("setup");
  const [lessonRaw, setLesson] = useState<number>(ALL_LESSONS);
  const [pairCount, setPairCount] = useState<number>(6);
  const [starredOnly, setStarredOnly] = useState<boolean>(() => intent.tab === "match" && intent.starredOnly);

  const [deckRaw, setDeck] = useState<VocabEntry[]>([]);
  const [enColRaw, setEnCol] = useState<VocabEntry[]>([]);
  const [faColRaw, setFaCol] = useState<VocabEntry[]>([]);
  const [selectedRaw, setSelected] = useState<MatchSelection | null>(null);
  const [matchedRaw, setMatched] = useState<Set<string>>(new Set());
  const [wrongPairRaw, setWrongPair] = useState<{ en: string; fa: string } | null>(null);
  const [missedWordsRaw, setMissedWords] = useState<{ front: string; back: string }[]>([]);
  const [attemptsRaw, setAttempts] = useState(0);
  const [secsRaw, setSecs] = useState(0);
  const [isRecordRaw, setIsRecord] = useState(false);
  const [liveMsgRaw, setLiveMsg] = useState("");
  const busyRef = useRef(false);

  if (scopedBook !== bookId) {
    setScopedBook(bookId); setPhase("setup"); setLesson(ALL_LESSONS);
    setDeck([]); setEnCol([]); setFaCol([]); setSelected(null);
    setMatched(new Set()); setWrongPair(null); setMissedWords([]);
    setAttempts(0); setSecs(0); setIsRecord(false); setLiveMsg("");
  }

  if (intent.tab === "match" && intent.nonce !== handledNonce) {
    setHandledNonce(intent.nonce); setStarredOnly(Boolean(intent.starredOnly)); setPhase("setup");
  }

  const sameBook = scopedBook === bookId;
  const phase: MatchPhase = sameBook ? phaseRaw : "setup";
  const lesson = useMemo(() => {
    const candidate = sameBook ? lessonRaw : ALL_LESSONS;
    return candidate === ALL_LESSONS || data.vocab.lessons.some((l) => l.lesson === candidate) ? candidate : ALL_LESSONS;
  }, [sameBook, lessonRaw, data.vocab.lessons]);
  const deck = useMemo(() => (sameBook ? deckRaw : []), [sameBook, deckRaw]);
  const enCol = useMemo(() => (sameBook ? enColRaw : []), [sameBook, enColRaw]);
  const faCol = useMemo(() => (sameBook ? faColRaw : []), [sameBook, faColRaw]);
  const selected = sameBook ? selectedRaw : null;
  const matched = useMemo(() => (sameBook ? matchedRaw : new Set<string>()), [sameBook, matchedRaw]);
  const wrongPair = sameBook ? wrongPairRaw : null;
  const missedWords = useMemo(() => (sameBook ? missedWordsRaw : []), [sameBook, missedWordsRaw]);
  const attempts = sameBook ? attemptsRaw : 0;
  const secs = sameBook ? secsRaw : 0;
  const isRecord = sameBook ? isRecordRaw : false;
  const liveMsg = sameBook ? liveMsgRaw : "";

  useEffect(() => { if (intent.tab === "match" && intent.nonce > 0) clearPracticeIntent(); }, [intent.tab, intent.nonce]);
  useEffect(() => { busyRef.current = false; stopSpeaking(); }, [bookId]);

  const basePool = useMemo(() => (lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)), [data.vocab, lesson]);
  const activePool = useMemo(() => (starredOnly ? basePool.filter((w) => starred.has(w.word)) : basePool), [basePool, starredOnly, starred]);

  const best = useSyncExternalStore(subscribeGameData, () => {
    try { const raw = localStorage.getItem(bestKey(pairCount, bookId)); return raw ? Number(raw) : null; }
    catch { return null; }
  }, () => null);

  useEffect(() => {
    if (phase !== "playing") return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const start = useCallback(() => {
    const chosen = pickUniquePairs(activePool, pairCount);
    if (chosen.length < 3) {
      toast.error(starredOnly ? "واژه ستاره‌دار کافی در این محدوده نیست! ⭐" : "واژه کافی برای این درس پیدا نشد");
      return;
    }
    setScopedBook(bookId); setDeck(chosen); setEnCol(shuffle(chosen)); setFaCol(shuffle(chosen));
    setSelected(null); setMatched(new Set()); setWrongPair(null); setMissedWords([]);
    setAttempts(0); setSecs(0); setIsRecord(false); setLiveMsg("");
    busyRef.current = false; setPhase("playing");
  }, [activePool, bookId, pairCount, starredOnly]);

  const finish = useCallback((finalAttempts: number, finalMissedCount: number) => {
    touchStreak(); recordStudySession();
    const acc = Math.round((deck.length / Math.max(finalAttempts, deck.length)) * 100);
    const duration = Math.max(1, secs + 1);
    if (bookId) {
      bumpPlays(bookId, "match");
      saveAttempt(bookId, "match", {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: deck.length,
        correct: Math.max(0, deck.length - finalMissedCount),
        duration,
        detail: { pairCount, attempts: finalAttempts, accuracy: acc },
      });
    }
    try {
      const key = bestKey(pairCount, bookId);
      const prev = Number(localStorage.getItem(key) ?? "0");
      if (!prev || duration < prev) {
        localStorage.setItem(key, String(duration));
        setIsRecord(true); emitRecord("بازی تطبیق واژه"); notifyGameData();
      }
    } catch { /* noop */ }
    playSound("win");
    toast.success(`بازی تطبیق تمام شد — ${acc.toLocaleString("fa-IR")}٪ دقت! 🎯`);
    setLiveMsg("همه جفت‌ها کامل شد! 🎉"); setPhase("done");
  }, [bookId, deck.length, lesson, pairCount, secs]);

  const clickTile = useCallback((side: MatchSide, word: string) => {
    if (!sameBook || phase !== "playing" || busyRef.current || matched.has(word)) return;
    if (!selected) { setSelected({ side, word }); return; }
    if (selected.side === side) { setSelected(selected.word === word ? null : { side, word }); return; }
    const en = selected.side === "en" ? selected : { side, word };
    const fa = selected.side === "fa" ? selected : { side, word };
    const finalAttempts = attempts + 1;
    setAttempts(finalAttempts);

    if (en.word === fa.word) {
      const next = new Set(matched); next.add(en.word);
      setMatched(next); setSelected(null); setLiveMsg(`«${en.word}» جفت شد — درست بود!`);
      playSound("correct"); recordSRS(en.word, true); speak(en.word, { speed });
      if (next.size >= deck.length) { busyRef.current = true; finish(finalAttempts, missedWords.length); }
    } else {
      busyRef.current = true; playSound("wrong"); setWrongPair({ en: en.word, fa: fa.word });
      setLiveMsg("جفت غلط — دوباره تلاش کن"); recordSRS(en.word, false);
      const entry = deck.find((d) => d.word === en.word);
      if (entry) setMissedWords((prev) => prev.some((w) => w.front === entry.word) ? prev : [...prev, { front: entry.word, back: entry.meaning }]);
      setTimeout(() => { setWrongPair(null); setSelected(null); busyRef.current = false; }, 620);
    }
  }, [attempts, deck, finish, matched, missedWords.length, phase, sameBook, selected, speed]);

  return {
    data, starredCount: starred.count, phase, setPhase, lesson, setLesson, pairCount, setPairCount,
    starredOnly, setStarredOnly, deck, enCol, faCol, selected, matched, wrongPair, missedWords,
    attempts, secs, isRecord, liveMsg, best, start, clickTile,
  };
}

export type MatchGameController = ReturnType<typeof useMatchGame>;
