"use client";

/**
 * آزمایشگاه بازی‌های فکری — ارکستراتور سبک و تفکیک‌شدهٔ هاب بازی‌ها.
 */

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { ALL_GAMES } from "./hub/catalog";
import { getPlaysSnapshot, getServerPlaysSnapshot, subscribePlaysData } from "./hub/plays-store";
import { GAME_COMPONENTS, useGamesPrefetch } from "./hub/use-games-prefetch";
import { useGameLaunch } from "./hub/use-game-launch";
import { useDuelDialogState } from "./hub/use-duel-dialog-state";
import { useHubNavigation } from "./hub/use-hub-navigation";
import { useHubSmartPick } from "./hub/use-hub-smart-pick";
import { HubActiveGameProvider } from "./hub/active-game-context";
import { ActiveGameStage } from "./hub/active-game-bar";
import { GamesGrid, HubHeroCard, OnlineDuelDialogs } from "./hub/hub-cards";
import { HubFeaturedRow } from "./hub/hub-featured-row";
import { HubFilterBar } from "./hub/hub-filter-bar";
import { LeaderboardQuickSheet } from "./hub/leaderboard-quick-sheet";
import type { ActiveLeaderboardGameKey } from "./leaderboard-helpers";
import {
  countGamesByCategory, filterHubGames, getFeaturedHubGames, getGameCategoryMeta, getNextGameKey,
} from "./hub/games-hub-helpers";
import { WordleDailyChip } from "./wordle/daily-chip";

export type { GameKey } from "./hub/catalog";

export function GamesHub() {
  const data = useBookData();
  const { bookId } = useBook();
  const bookKey = bookId ?? "";
  const [boardOpen, setBoardOpen] = useState(false);

  const nav = useHubNavigation(bookKey);
  const duel = useDuelDialogState(nav.enterGame);
  useGameLaunch(nav.enterGame, duel.openOnlineDuel);
  useGamesPrefetch(nav.active);

  const plays = useSyncExternalStore(
    subscribePlaysData,
    () => getPlaysSnapshot(bookKey),
    getServerPlaysSnapshot,
  );
  const totalPlays = useMemo(() => Object.values(plays).reduce((a, b) => a + b, 0), [plays]);
  const tabCounts = useMemo(() => countGamesByCategory(plays), [plays]);
  const featuredGames = useMemo(() => getFeaturedHubGames(), []);
  const featuredKeys = useMemo(() => new Set(featuredGames.map((g) => g.key)), [featuredGames]);
  const smartPick = useHubSmartPick(plays);
  const showFeaturedRow = nav.categoryFilter === "all" && nav.searchQuery.trim().length === 0;

  const filteredGames = useMemo(() => {
    const list = filterHubGames(plays, nav.categoryFilter, nav.searchQuery);
    return showFeaturedRow ? list.filter((g) => !featuredKeys.has(g.key)) : list;
  }, [plays, nav.categoryFilter, nav.searchQuery, showFeaturedRow, featuredKeys]);

  const handleResetFilters = useCallback(() => {
    nav.setCategoryFilter("all");
    nav.setSearchQuery("");
  }, [nav]);

  const handleLaunchFromBoard = useCallback(
    (game: ActiveLeaderboardGameKey) => {
      if (game === "duel-online") duel.openOnlineDuel();
      else nav.enterGame(game);
    },
    [duel, nav],
  );

  const activeInfo = nav.active ? ALL_GAMES.find((g) => g.key === nav.active) ?? null : null;
  const nextKey = nav.active ? getNextGameKey(nav.active) : null;
  const nextInfo = nextKey ? ALL_GAMES.find((g) => g.key === nextKey) ?? null : null;
  const nextLabel = nextInfo ? `بازی بعدی: ${nextInfo.name}` : null;

  const hubContextValue = useMemo(
    () =>
      nav.active
        ? {
            gameKey: nav.active,
            nextLabel,
            onRequestExitToHub: () => nav.requestNav({ kind: "hub" }),
            onRequestNextGame: nextInfo
              ? () => nav.requestNav({ kind: "game", key: nextInfo.key, name: nextInfo.name })
              : null,
            setShellMounted: nav.setShellMounted,
            setManualPlaying: nav.setManualPlaying,
          }
        : null,
    [nav.active, nextInfo, nextLabel, nav.requestNav, nav.setShellMounted, nav.setManualPlaying],
  );

  if (nav.active && activeInfo && hubContextValue) {
    const ActiveGameComponent = GAME_COMPONENTS[nav.active];
    return (
      <HubActiveGameProvider value={hubContextValue}>
        <ActiveGameStage
          barProps={{
            info: activeInfo,
            skillLabel: getGameCategoryMeta(nav.active).skillLabel,
            playCount: plays[nav.active] ?? 0,
            nextLabel,
            hiddenByShell: nav.shellMounted,
            onRequestExit: hubContextValue.onRequestExitToHub,
            onRequestNext: hubContextValue.onRequestNextGame,
          }}
          dialogProps={{
            open: nav.pendingNav !== null,
            pendingNextName: nav.pendingNav?.kind === "game" ? nav.pendingNav.name : null,
            onOpenChange: (open) => { if (!open) nav.setPendingNav(null); },
            onConfirm: () => { if (nav.pendingNav) nav.commitNav(nav.pendingNav); },
          }}
        >
          <ActiveGameComponent />
        </ActiveGameStage>
      </HubActiveGameProvider>
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-4 lg:max-w-5xl xl:max-w-6xl" aria-label="آزمایشگاه بازی‌های فکری">
      <HubHeroCard
        bookTitle={data.info.title}
        totalPlays={totalPlays}
        plays={plays}
        smartPick={smartPick}
        onSelectGame={nav.enterGame}
        onOpenLeaderboard={() => setBoardOpen(true)}
      />

      {showFeaturedRow && <WordleDailyChip onOpen={() => nav.enterGame("wordle")} />}

      {showFeaturedRow && (
        <HubFeaturedRow
          featuredGames={featuredGames}
          plays={plays}
          missionGameKey={smartPick.missionGameKey}
          onOpenDuel={() => duel.openOnlineDuel()}
          onSelectGame={nav.enterGame}
        />
      )}

      <HubFilterBar
        activeCategory={nav.categoryFilter}
        counts={tabCounts}
        searchQuery={nav.searchQuery}
        onSelectCategory={nav.setCategoryFilter}
        onSearchChange={nav.setSearchQuery}
      />

      <GamesGrid
        plays={plays}
        games={filteredGames}
        activeCategory={nav.categoryFilter}
        missionGameKey={smartPick.missionGameKey}
        onSelect={nav.enterGame}
        onResetFilters={handleResetFilters}
      />

      <p className="text-center text-[11px] leading-5 text-muted-foreground">
        پاسخ‌های غلط بازی‌ها به صف «مرور هوشمند» هم راه پیدا می‌کنند — بازی کن، یاد بگیر، مرور کن!
      </p>

      {bookId && (
        <LeaderboardQuickSheet
          open={boardOpen}
          book={bookId}
          initialGame={smartPick.game.key}
          onOpenChange={setBoardOpen}
          onLaunchGame={handleLaunchFromBoard}
        />
      )}

      <OnlineDuelDialogs
        open={duel.duelOpen}
        confirmOpen={duel.duelConfirm}
        lockMode={duel.duelMode}
        initialJoinCode={duel.duelLaunch.joinCode}
        initialChallengeId={duel.duelLaunch.challengeId}
        onOpenLocal2P={duel.openLocal2P}
        onDialogOpenChange={duel.handleDuelOpenChange}
        onConfirmOpenChange={duel.setDuelConfirm}
        onLockChange={duel.handleDuelLockChange}
        onModeChange={duel.handleDuelModeChange}
        onExit={duel.handleDuelExit}
      />
    </section>
  );
}
