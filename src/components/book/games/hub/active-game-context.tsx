"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { GameKey } from "./catalog";

/**
 * کانتکست هماهنگ‌سازی میان `GamesHub` و `GameShell`:
 * - جلوگیری از نمایش هدر دوگانه هنگام مانت شدن `GameShell`
 * - فراهم کردن اکشن‌های محافظت‌شدهٔ «آزمایشگاه» و «بازی بعدی» در هدر واحد `GameShell`
 * - همگام‌سازی وضعیت اجرای دستی (برای بازی‌هایی مانند شوتر سه‌بعدی) با گارد خروج
 */
export interface HubActiveGameContextValue {
  gameKey: GameKey;
  nextLabel: string | null;
  onRequestExitToHub: () => void;
  onRequestNextGame: (() => void) | null;
  setShellMounted: (mounted: boolean) => void;
  setManualPlaying: (playing: boolean) => void;
}

const HubActiveGameContext = createContext<HubActiveGameContextValue | null>(null);

export function HubActiveGameProvider({
  value,
  children,
}: {
  value: HubActiveGameContextValue;
  children: ReactNode;
}) {
  return <HubActiveGameContext.Provider value={value}>{children}</HubActiveGameContext.Provider>;
}

export function useHubActiveGame(): HubActiveGameContextValue | null {
  return useContext(HubActiveGameContext);
}
