"use client";

/**
 * use-snakes-setup — هوک تفکیک‌شدهٔ وضعیت راه‌اندازی و بورد فعال بازی «مار و پله واژگانی» (فاز ۲).
 */

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { BookData } from "@/data/books/types";
import { useSRSData } from "@/lib/srs-store";
import { cleanHeadword } from "@/lib/word-clean";
import { loadBest, subscribeGameData } from "../shared";
import { filterSnakesPool, loadSnakesSession, type SnakesSavedSession } from "./autosave";
import { buildBoardGeometry } from "./board-geometry";
import { getBoardById, todayBoardSeed } from "./boards-catalog";
import { loadDailySeededRecord } from "./daily-challenge";
import { countWeakQuestionsInPool } from "./question-deck";
import { ALL_LESSON, GAME_KEY, resolveSnakesLesson, type BestRecord, type BoardId, type BotPersona, type CatKey, type Mode } from "./types";

export function useSnakesSetup(activeBookId: string, data: BookData) {
  const [mode, setMode] = useState<Mode>("hotseat");
  const [boardId, setBoardIdRaw] = useState<BoardId>("classic");
  const [activeSeed, setActiveSeed] = useState<number | null>(null);
  const [botPersona, setBotPersona] = useState<BotPersona>("adaptive");
  const [count, setCount] = useState(2);
  const [names, setNames] = useState<string[]>(["", "", "", ""]);
  const lessons = useMemo(() => [...new Set(data.quiz.seed.map((s) => s.lesson))].sort((a, b) => a - b), [data.quiz.seed]);
  const [rawLesson, setLesson] = useState<number>(ALL_LESSON);
  const [cat, setCat] = useState<CatKey>("all");
  const [savedSession, setSavedSession] = useState<SnakesSavedSession | null>(() => loadSnakesSession(activeBookId));
  const srsItems = useSRSData();

  const lesson = resolveSnakesLesson(rawLesson, lessons);
  const activeBoard = useMemo(() => getBoardById(boardId, activeSeed ?? todayBoardSeed()), [boardId, activeSeed]);
  const boardGeom = useMemo(() => buildBoardGeometry(activeBoard), [activeBoard]);
  const { knownVocabSet, vocabMeanings } = useMemo(() => {
    const known = new Set<string>();
    const meanings = new Map<string, string>();
    for (const v of data.vocab.all) {
      const key = cleanHeadword(v.word).toLowerCase();
      if (!key) continue;
      known.add(key);
      if (!meanings.has(key) && v.meaning?.trim()) meanings.set(key, v.meaning.trim());
    }
    return { knownVocabSet: known, vocabMeanings: meanings };
  }, [data.vocab.all]);
  const modeScope = mode === "bot" ? "vs-bot" : "hotseat";
  const pool = useMemo(() => filterSnakesPool(data.quiz.seed, lesson, cat), [data.quiz.seed, lesson, cat]);
  const weakCount = useMemo(() => countWeakQuestionsInPool(pool, srsItems, knownVocabSet), [pool, srsItems, knownVocabSet]);
  const countFor = useCallback((l: number) => filterSnakesPool(data.quiz.seed, l, cat).length, [data.quiz.seed, cat]);
  const best = useSyncExternalStore(subscribeGameData, () => loadBest<BestRecord>(activeBookId, GAME_KEY, modeScope)?.time ?? null, () => null);
  const dailyBestKey = useSyncExternalStore(
    subscribeGameData,
    () => {
      const rec = loadDailySeededRecord(activeBookId, todayBoardSeed());
      return rec ? JSON.stringify(rec) : "";
    },
    () => "",
  );
  const dailyBest = useMemo(() => (dailyBestKey ? (JSON.parse(dailyBestKey) as ReturnType<typeof loadDailySeededRecord>) : null), [dailyBestKey]);
  const setBoardId = useCallback((id: BoardId) => { setActiveSeed(null); setBoardIdRaw(id); }, []);

  return {
    mode, setMode, boardId, setBoardId, setBoardIdRaw, activeSeed, setActiveSeed,
    botPersona, setBotPersona, count, setCount, names, setNames,
    lessons, rawLesson, lesson, setLesson, cat, setCat,
    savedSession, setSavedSession, activeBoard, boardGeom, knownVocabSet, vocabMeanings, pool, weakCount, countFor, best, dailyBest,
  };
}
