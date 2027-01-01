"use client";

/**
 * قاب استاندارد بازی‌ها (GameShell) — هدر واحد (ادغام‌شده با ناوبری آزمایشگاه) + لایه‌های حس بازی.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { cn } from "@/lib/utils";
import { useHubActiveGame } from "../hub/active-game-context";
import { FloatingScoreLayer } from "../juice/floating-score-layer";
import { ScreenFlashOverlay } from "../juice/screen-flash-overlay";
import { useTraumaShake } from "../juice/use-trauma-shake";
import { GameShellHeader } from "./game-shell-header";
import { getSeasonTheme } from "./theme";

export interface GameShellProps {
  /** نام فارسی بازی (همچنین aria-label ریشه) */
  title: string;
  icon: ReactNode;
  /** بج‌های آمار کنار نام (زمان/حرکت/…) */
  stats?: ReactNode;
  /** پیام اعلام زندهٔ مرکزی — بازی فقط مقدار می‌دهد؛ باکس sr-only خود شِل است */
  liveMsg?: string;
  /** نوار پیشرفت یا هر لایهٔ بین هدر و بدنه */
  progress?: ReactNode;
  paused?: boolean;
  onPauseToggle?: () => void;
  muted?: boolean;
  onMuteToggle?: () => void;
  onHelp?: () => void;
  /** انصراف/خروج — اجباری؛ نگهبان خروج را خود بازی قبل از انجام می‌تواند بگذارد */
  onExit: () => void;
  exitLabel?: string;
  /** حالت عریض برای بازی‌های تخته‌ای دو-ستونه (حذف اسکرول عمودی در دسکتاپ) */
  wide?: boolean;
  /** غیرفعال‌کردن transform شِل (مثلاً در تمام‌صفحهٔ شوتر تا position:fixed اسیر نشود) */
  disableShake?: boolean;
  /** همگام‌سازی اختیاری وضعیت دور فعال برای بازی‌هایی که جلسهٔ تله‌متری مجزا نمی‌سازند */
  sessionActive?: boolean;
  children: ReactNode;
}

export function GameShell({
  title,
  icon,
  stats,
  liveMsg,
  progress,
  paused,
  onPauseToggle,
  muted,
  onMuteToggle,
  onHelp,
  onExit,
  exitLabel = "انصراف",
  wide = false,
  disableShake = false,
  sessionActive,
  children,
}: GameShellProps) {
  const season = useMemo(() => getSeasonTheme(), []);
  const { shakeTransform, popups } = useTraumaShake();
  const [motionReduced, setMotionReduced] = useState<boolean>(() =>
    globalFeedbackBus.syncSavedAccessibility(),
  );
  const hubCtx = useHubActiveGame();
  const setShellMounted = hubCtx?.setShellMounted;
  const setManualPlaying = hubCtx?.setManualPlaying;

  useEffect(() => {
    setShellMounted?.(true);
    return () => setShellMounted?.(false);
  }, [setShellMounted]);

  useEffect(() => {
    if (typeof sessionActive !== "boolean") return;
    setManualPlaying?.(sessionActive);
    return () => setManualPlaying?.(false);
  }, [sessionActive, setManualPlaying]);

  const handleToggleMotion = () => {
    setMotionReduced(globalFeedbackBus.toggleReducedMotion());
  };

  return (
    <div
      role="group"
      aria-label={`بازی ${title}`}
      className={cn(
        "mx-auto",
        !disableShake && "rise-in",
        wide ? "max-w-6xl space-y-2.5" : "max-w-2xl space-y-4 md:max-w-3xl lg:max-w-4xl",
      )}
    >
      <FloatingScoreLayer popups={popups} />
      <ScreenFlashOverlay />
      {season === "mehregan" && (
        <div
          aria-hidden
          className="h-1 w-full rounded-full bg-gradient-to-l from-rose-500/70 via-orange-400/60 to-amber-400/70"
        />
      )}

      <GameShellHeader
        title={title}
        icon={icon}
        stats={stats}
        season={season}
        motionReduced={motionReduced}
        onToggleMotion={handleToggleMotion}
        paused={paused}
        onPauseToggle={onPauseToggle}
        muted={muted}
        onMuteToggle={onMuteToggle}
        onHelp={onHelp}
        onExit={onExit}
        exitLabel={exitLabel}
        hubCtx={hubCtx}
      />

      {progress}

      <p role="status" aria-live="polite" className="sr-only">
        {liveMsg}
      </p>

      <div
        className={!disableShake && shakeTransform ? "will-change-transform" : undefined}
        style={!disableShake && shakeTransform ? { transform: shakeTransform } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
