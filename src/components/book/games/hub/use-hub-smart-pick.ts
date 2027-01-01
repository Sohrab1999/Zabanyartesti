"use client";

import { useMemo } from "react";
import { useMissions } from "@/lib/mission-store";
import { useSRSData } from "@/lib/srs-store";
import { ALL_GAMES, type GameInfo } from "./catalog";
import { computeHubSmartPick, type HubSmartPick } from "./hub-smart-pick";

export type { ActiveGameMission, HubSmartPick, SmartPickSource } from "./hub-smart-pick";

/**
 * هوک سبک و خواندنی لانچر هوشمند آزمایشگاه:
 * ترکیب لحظه‌ای مأموریت‌های روزانه (`useMissions`)، واژگان نیازمند مرور (`useSRSData`)
 * و تاریخچهٔ دورهای بازی (`plays-store`).
 */
export function useHubSmartPick(
  plays: Readonly<Record<string, number>>,
  games: readonly GameInfo[] = ALL_GAMES,
): HubSmartPick {
  const { quests } = useMissions();
  const srsItems = useSRSData();

  return useMemo(
    () => computeHubSmartPick({ quests, srsItems, plays, games }),
    [quests, srsItems, plays, games],
  );
}
