"use client";

import { useEffect } from "react";
import { OPEN_GAME_EVENT, consumePendingGame } from "@/lib/nav-store";
import {
  consumePendingDuelLaunch,
  OPEN_DUEL_LAUNCH_EVENT,
  type PendingDuelLaunch,
} from "@/lib/duel/duel-launch-store";
import { ALL_GAMES, type GameKey } from "./catalog";

const VALID_HUB_KEYS = new Set<string>(ALL_GAMES.map((g) => g.key));

export interface DuelLaunchPayload {
  joinCode?: string;
  challengeId?: string;
}

function consumeDuelUrlParams(): DuelLaunchPayload | null {
  if (typeof window === "undefined") return null;
  const url = new URL(window.location.href);
  const duel = url.searchParams.get("duel")?.replace(/\D/g, "").slice(0, 4) || undefined;
  const challenge = url.searchParams.get("challenge")?.trim().toUpperCase().slice(0, 12) || undefined;
  if (!duel && !challenge) return null;
  url.searchParams.delete("duel");
  url.searchParams.delete("challenge");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  return { joinCode: duel, challengeId: challenge };
}

/**
 * اتصال آزمایشگاه بازی‌ها به رویداد پرش مستقیم و لینک‌های دعوت (?duel=XXXX و ?challenge=XXXXXX).
 */
export function useGameLaunch(
  onOpenGame: (key: GameKey) => void,
  onOpenOnlineDuel: (payload?: DuelLaunchPayload) => void,
) {
  useEffect(() => {
    const queued = consumePendingDuelLaunch();
    const deepLink = queued ?? consumeDuelUrlParams();
    if (deepLink) {
      onOpenOnlineDuel(deepLink);
    }

    const launch = (rawKey: string | null | undefined) => {
      if (!rawKey) return;
      if (rawKey === "duel-online") {
        onOpenOnlineDuel();
        return;
      }
      if (VALID_HUB_KEYS.has(rawKey)) {
        onOpenGame(rawKey as GameKey);
      }
    };

    launch(consumePendingGame());

    const onEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      launch(detail);
    };
    const onDuelLaunch = (ev: Event) => {
      const detail = (ev as CustomEvent<PendingDuelLaunch>).detail;
      const payload = consumePendingDuelLaunch() ?? detail;
      if (payload && (payload.joinCode || payload.challengeId)) {
        onOpenOnlineDuel(payload);
      }
    };
    window.addEventListener(OPEN_GAME_EVENT, onEvent);
    window.addEventListener(OPEN_DUEL_LAUNCH_EVENT, onDuelLaunch);
    return () => {
      window.removeEventListener(OPEN_GAME_EVENT, onEvent);
      window.removeEventListener(OPEN_DUEL_LAUNCH_EVENT, onDuelLaunch);
    };
  }, [onOpenGame, onOpenOnlineDuel]);
}
