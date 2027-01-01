"use client";

import { useEffect, useState } from "react";
import { Gamepad2, Library, Medal, Store, Swords, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useXp, levelInfo, DAILY_CAP } from "@/lib/xp-store";
import { useMissions } from "@/lib/mission-store";
import { useBadges } from "@/lib/badge-store";
import { useStreak } from "@/lib/streak-store";
import { useAccent, resolveEquippedAvatarEmoji } from "@/lib/accent-store";
import { useBook } from "@/lib/book-context";
import { OPEN_REWARDS_TAB_EVENT, consumePendingRewardsTab, requestView, type RewardsTabId } from "@/lib/nav-store";
import { consumeViewIntent, useViewIntent } from "@/lib/view-intent";
import { SuggestionBoard } from "./suggestion-board";
import { GameLeaderboard } from "./game-leaderboard";
import { RewardsMissionsCard, RewardsSummaryCard } from "./rewards/rewards-summary-and-missions";
import { RewardsBadgesTab, RewardsShopTab } from "./rewards/rewards-shop-and-badges";
import { LeaderboardSection } from "./rewards/rewards-leaderboard";
import { deriveLevelTitle } from "./rewards/rewards-studio-helpers";
import { useRewardsActions } from "./rewards/use-rewards-actions";

export function RewardsView() {
  const xp = useXp();
  const lvl = levelInfo(xp.total);
  const streak = useStreak();
  const missions = useMissions();
  const badges = useBadges();
  const { accent, shop } = useAccent();
  const { bookId } = useBook();
  const [activeTab, setActiveTab] = useState<RewardsTabId>(() => consumePendingRewardsTab() ?? "badges");
  const { buyTheme, buyAvatar, equipShopAvatar, buyFreeze } = useRewardsActions(streak.freezes);

  const viewIntent = useViewIntent();
  useEffect(() => {
    const onTabRequest = (ev: Event) => {
      const detail = (ev as CustomEvent<RewardsTabId>).detail;
      if (detail === "badges" || detail === "shop" || detail === "board" || detail === "games") setActiveTab(detail);
    };
    window.addEventListener(OPEN_REWARDS_TAB_EVENT, onTabRequest);
    return () => window.removeEventListener(OPEN_REWARDS_TAB_EVENT, onTabRequest);
  }, []);

  useEffect(() => {
    if (viewIntent?.view !== "rewards") return;
    const t = setTimeout(() => {
      const c = consumeViewIntent("rewards");
      if (!c) return;
      if (c.section === "badges" || c.section === "shop") {
        setActiveTab(c.section);
      } else if (c.section === "suggestions") {
        const el = document.getElementById("suggestion-board");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
        const input = el?.querySelector<HTMLInputElement>("input");
        if (input) setTimeout(() => input.focus({ preventScroll: true }), 250);
      } else {
        document.getElementById("rewards-missions-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 0);
    return () => clearTimeout(t);
  }, [viewIntent]);

  const allClaimed = missions.quests.length > 0 && missions.quests.every((q) => q.claimed);
  const dayPct = Math.min(100, Math.round((xp.dayXp / DAILY_CAP) * 100));
  const levelTitle = deriveLevelTitle(lvl.level);
  const avatarEmoji = resolveEquippedAvatarEmoji(shop);

  return (
    <section aria-label="جایزه‌ها" className="mx-auto w-full min-w-0 max-w-4xl space-y-5 overflow-x-clip xl:max-w-6xl">
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
          <Trophy className="size-5 text-amber-500" aria-hidden /> جایزه‌ها
        </h2>
        <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
          لقب فعلی: {levelTitle}
        </span>
        <p className="w-full text-xs text-muted-foreground">سطح، زنجیره، مأموریت‌های روزانه، فروشگاه سکه و لیگ هفتگی</p>
      </header>

      <RewardsSummaryCard
        xp={xp} lvl={lvl} streak={streak} dayPct={dayPct}
        avatarEmoji={avatarEmoji} onGoShopFreeze={() => setActiveTab("shop")}
      />
      <div id="rewards-missions-section">
        <RewardsMissionsCard quests={missions.quests} allClaimed={allClaimed} />
      </div>

      <Tabs dir="rtl" value={activeTab} onValueChange={(v) => setActiveTab(v as RewardsTabId)} className="w-full min-w-0">
        <TabsList className="grid w-full min-w-0 grid-cols-4 gap-0.5 p-1">
          <TabsTrigger value="badges" className="min-h-11 min-w-0 gap-1 px-1.5 text-[11px] sm:gap-1.5 sm:px-3 sm:text-sm">
            <Medal className="size-3.5 shrink-0 sm:size-4" aria-hidden />
            <span className="truncate">نشان‌ها</span>
          </TabsTrigger>
          <TabsTrigger value="shop" className="min-h-11 min-w-0 gap-1 px-1.5 text-[11px] sm:gap-1.5 sm:px-3 sm:text-sm">
            <Store className="size-3.5 shrink-0 sm:size-4" aria-hidden />
            <span className="truncate">فروشگاه</span>
          </TabsTrigger>
          <TabsTrigger value="board" className="min-h-11 min-w-0 gap-1 px-1.5 text-[11px] sm:gap-1.5 sm:px-3 sm:text-sm">
            <Trophy className="size-3.5 shrink-0 sm:size-4" aria-hidden />
            <span className="truncate sm:hidden">رده‌بندی</span>
            <span className="hidden truncate sm:inline">رده‌بندی هفتگی</span>
          </TabsTrigger>
          <TabsTrigger value="games" className="min-h-11 min-w-0 gap-1 px-1.5 text-[11px] sm:gap-1.5 sm:px-3 sm:text-sm">
            <Swords className="size-3.5 shrink-0 sm:size-4" aria-hidden />
            <span className="truncate">بازی‌ها</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="badges" className="mt-4 min-w-0"><RewardsBadgesTab badges={badges} /></TabsContent>
        <TabsContent value="shop" className="mt-4 min-w-0">
          <RewardsShopTab
            accent={accent} shop={shop} freezes={streak.freezes} coins={xp.coins}
            onBuyTheme={buyTheme} onBuyAvatar={buyAvatar} onEquipAvatar={equipShopAvatar} onBuyFreeze={buyFreeze}
          />
        </TabsContent>
        <TabsContent value="board" className="mt-4 min-w-0"><LeaderboardSection /></TabsContent>
        <TabsContent value="games" className="mt-4 min-w-0">
          {bookId ? (
            <GameLeaderboard book={bookId} />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/40 p-8 text-center text-sm text-muted-foreground">
              <Gamepad2 className="size-7 text-muted-foreground/70" aria-hidden />
              <p>برای دیدن رده‌بندی بازی‌ها، یک کتاب را از قفسه باز کن.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => requestView("shelf")} className="min-h-10 gap-1.5 rounded-xl font-semibold">
                <Library className="size-4" aria-hidden /> باز کردن قفسه کتاب
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <SuggestionBoard />
    </section>
  );
}
