"use client";

import { useCallback, useRef, useState } from "react";
import type { ArenaMode } from "../duel/use-duel-room-actions";
import type { GameKey } from "./catalog";
import type { DuelLaunchPayload } from "./use-game-launch";

/**
 * مدیریت ایزولهٔ وضعیت دیالوگ‌های «آرنای دوئل» (باز/بسته، قفل حین مسابقه، نوع حالت و تأیید خروج).
 */
export function useDuelDialogState(onSelectGame: (key: GameKey) => void) {
  const [duelOpen, setDuelOpen] = useState(false);
  const [duelConfirm, setDuelConfirm] = useState(false);
  const [duelLaunch, setDuelLaunch] = useState<DuelLaunchPayload>({});
  const [duelMode, setDuelMode] = useState<ArenaMode>("online");
  const duelLockRef = useRef(false);

  const handleDuelLockChange = useCallback((locked: boolean) => {
    duelLockRef.current = locked;
  }, []);

  const handleDuelModeChange = useCallback((mode: ArenaMode) => {
    setDuelMode(mode);
  }, []);

  const handleDuelExit = useCallback(() => {
    duelLockRef.current = false;
    setDuelConfirm(false);
    setDuelOpen(false);
    setDuelLaunch({});
  }, []);

  const handleDuelOpenChange = useCallback((open: boolean) => {
    if (!open && duelLockRef.current) {
      setDuelConfirm(true);
      return;
    }
    setDuelOpen(open);
    if (!open) setDuelLaunch({});
  }, []);

  const openOnlineDuel = useCallback((payload?: DuelLaunchPayload) => {
    setDuelLaunch(payload ?? {});
    setDuelOpen(true);
  }, []);

  const openLocal2P = useCallback(() => {
    duelLockRef.current = false;
    setDuelOpen(false);
    setDuelLaunch({});
    onSelectGame("duel");
  }, [onSelectGame]);

  return {
    duelOpen,
    duelConfirm,
    duelLaunch,
    duelMode,
    setDuelConfirm,
    openOnlineDuel,
    openLocal2P,
    handleDuelLockChange,
    handleDuelModeChange,
    handleDuelExit,
    handleDuelOpenChange,
  };
}
