"use client";

import { useEffect, type ComponentType } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent } from "@/components/ui/card";
import { PLAYABLE_GAME_MAP } from "@/lib/games-catalog";
import type { GameKey } from "./catalog";

/**
 * هر بازی در چانک جدا و lazy است؛ صفر تأثیر روی باندل اولیهٔ صفحهٔ اصلی.
 */
export function GameChunkLoading() {
  return (
    <Card>
      <CardContent className="flex h-64 items-center justify-center gap-3 p-6 text-sm text-muted-foreground">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        در حال آماده‌سازی بازی…
      </CardContent>
    </Card>
  );
}

interface GamePrefetchEntry {
  target: string;
  load: () => Promise<unknown>;
}

const GAME_PREFETCH_MAP: Readonly<Record<GameKey, GamePrefetchEntry>> = {
  memory: { target: "../memory-game", load: () => import("../memory-game") },
  scramble: { target: "../scramble-game", load: () => import("../scramble-game") },
  cloze: { target: "../cloze-game", load: () => import("../cloze-game") },
  "word-search": { target: "../wordsearch-game", load: () => import("../wordsearch-game") },
  "speed-quiz": { target: "../speed-quiz", load: () => import("../speed-quiz") },
  "flappy-quiz": { target: "../flappy-quiz", load: () => import("../flappy-quiz") },
  "snakes-ladders": { target: "../snakes-ladders", load: () => import("../snakes-ladders") },
  crossword: { target: "../crossword", load: () => import("../crossword") },
  wordle: { target: "../wordle", load: () => import("../wordle") },
  hangman: { target: "../hangman-game", load: () => import("../hangman-game") },
  "sentence-builder": { target: "../sentence-builder-game", load: () => import("../sentence-builder-game") },
  duel: { target: "../duel-game", load: () => import("../duel-game") },
  "listening-hunt": { target: "../listening-hunt-game", load: () => import("../listening-hunt-game") },
  "adventure-map": { target: "../adventure-map", load: () => import("../adventure-map") },
  "fps-shooter": { target: "../fps", load: () => import("../fps") },
};

const IDLE_PREFETCH_ORDER: readonly GameKey[] = [
  "memory", "wordle", "hangman", "speed-quiz", "crossword",
  "scramble", "cloze", "word-search", "flappy-quiz", "snakes-ladders",
  "sentence-builder", "listening-hunt", "adventure-map", "duel", "fps-shooter",
];

/** بازی‌های سنگین WebGL (مثل شوتر سه‌بعدی) از صف خودکار Idle خارج و صرفاً در Hover/Focus بارگذاری می‌شوند */
const IDLE_PREFETCH_KEYS: readonly GameKey[] = IDLE_PREFETCH_ORDER.filter(
  (key) => !PLAYABLE_GAME_MAP[key].heavyWebGL,
);

export const PREFETCH_TARGETS: readonly string[] = IDLE_PREFETCH_KEYS.map(
  (key) => GAME_PREFETCH_MAP[key].target,
);

const prefetchedKeys = new Set<GameKey>();

export function prefetchGameChunk(key: GameKey): void {
  if (prefetchedKeys.has(key)) return;
  prefetchedKeys.add(key);
  void GAME_PREFETCH_MAP[key].load().catch(() => {
    prefetchedKeys.delete(key);
  });
}

const MemoryGame = dynamic(() => import("../memory-game").then((m) => m.MemoryGame), { ssr: false, loading: GameChunkLoading });
const ScrambleGame = dynamic(() => import("../scramble-game").then((m) => m.ScrambleGame), { ssr: false, loading: GameChunkLoading });
const ClozeGame = dynamic(() => import("../cloze-game").then((m) => m.ClozeGame), { ssr: false, loading: GameChunkLoading });
const WordSearchGame = dynamic(() => import("../wordsearch-game").then((m) => m.WordSearchGame), { ssr: false, loading: GameChunkLoading });
const SpeedQuizGame = dynamic(() => import("../speed-quiz").then((m) => m.SpeedQuizGame), { ssr: false, loading: GameChunkLoading });
const FlappyQuizGame = dynamic(() => import("../flappy-quiz").then((m) => m.FlappyQuizGame), { ssr: false, loading: GameChunkLoading });
const SnakesLaddersGame = dynamic(() => import("../snakes-ladders").then((m) => m.SnakesLaddersGame), { ssr: false, loading: GameChunkLoading });
const CrosswordGame = dynamic(() => import("../crossword").then((m) => m.CrosswordGame), { ssr: false, loading: GameChunkLoading });
const WordleGame = dynamic(() => import("../wordle").then((m) => m.WordleGame), { ssr: false, loading: GameChunkLoading });
const HangmanGame = dynamic(() => import("../hangman-game").then((m) => m.HangmanGame), { ssr: false, loading: GameChunkLoading });
const SentenceBuilderGame = dynamic(() => import("../sentence-builder-game").then((m) => m.SentenceBuilderGame), { ssr: false, loading: GameChunkLoading });
const DuelGame = dynamic(() => import("../duel-game").then((m) => m.DuelGame), { ssr: false, loading: GameChunkLoading });
const ListeningHuntGame = dynamic(() => import("../listening-hunt-game").then((m) => m.ListeningHuntGame), { ssr: false, loading: GameChunkLoading });
const AdventureMapGame = dynamic(() => import("../adventure-map").then((m) => m.AdventureMapGame), { ssr: false, loading: GameChunkLoading });
const FpsShooterGame = dynamic(() => import("../fps").then((m) => m.FpsShooterGame), { ssr: false, loading: GameChunkLoading });

export const DuelArena = dynamic(() => import("../duel/duel-arena").then((m) => m.DuelArena), {
  ssr: false,
  loading: GameChunkLoading,
});

export const GAME_COMPONENTS: Record<GameKey, ComponentType> = {
  memory: MemoryGame,
  scramble: ScrambleGame,
  cloze: ClozeGame,
  "word-search": WordSearchGame,
  "speed-quiz": SpeedQuizGame,
  "flappy-quiz": FlappyQuizGame,
  "snakes-ladders": SnakesLaddersGame,
  crossword: CrosswordGame,
  wordle: WordleGame,
  hangman: HangmanGame,
  "sentence-builder": SentenceBuilderGame,
  duel: DuelGame,
  "listening-hunt": ListeningHuntGame,
  "adventure-map": AdventureMapGame,
  "fps-shooter": FpsShooterGame,
};

/**
 * پیش‌بارگذاری بودجه‌دار چانک‌های سبک بازی در زمان بیکاری مرورگر (۲ چانک در هر تیک idle با فاصلهٔ ۹۰۰ms).
 */
export function useGamesPrefetch(active: GameKey | null): void {
  useEffect(() => {
    if (active) return;
    const idle = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const BATCH = 2;
    const GAP_MS = 900;
    let cursor = 0;
    let cancelled = false;
    let idleId: number | null = null;
    let gapId: ReturnType<typeof setTimeout> | null = null;

    const scheduleNext = () => {
      if (cancelled || cursor >= IDLE_PREFETCH_KEYS.length) return;
      if (typeof idle.requestIdleCallback === "function") {
        idleId = idle.requestIdleCallback(step);
      } else {
        gapId = setTimeout(step, 1200);
      }
    };

    const step = () => {
      idleId = null;
      if (cancelled) return;
      const end = Math.min(cursor + BATCH, IDLE_PREFETCH_KEYS.length);
      for (; cursor < end; cursor += 1) prefetchGameChunk(IDLE_PREFETCH_KEYS[cursor]!);
      if (cursor < IDLE_PREFETCH_KEYS.length) gapId = setTimeout(scheduleNext, GAP_MS);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (idleId !== null && typeof idle.cancelIdleCallback === "function") idle.cancelIdleCallback(idleId);
      if (gapId !== null) clearTimeout(gapId);
    };
  }, [active]);
}
