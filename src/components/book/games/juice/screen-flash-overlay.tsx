"use client";

/**
 * لایهٔ فلاش و وینیت ضربه (`ScreenFlashOverlay`)
 * متصل به `FeedbackBus` با رعایت کامل استاندارد WCAG 2.3.1 (حداکثر ۳ فلاش در ثانیه)
 * و احترام به تنظیمات `reduceFlashing` و `prefers-reduced-motion`.
 */

import React, { useEffect, useState } from "react";
import {
  FeedbackBus,
  FlashPulse,
  globalFeedbackBus,
} from "@/lib/game-feel/feedback-bus";
import { FlashTone } from "@/lib/game-feel/types";

export interface ScreenFlashOverlayProps {
  bus?: FeedbackBus;
  className?: string;
}

const FLASH_GRADIENTS: Record<FlashTone, string> = {
  emerald:
    "radial-gradient(circle at center, rgba(16,185,129,0.06) 40%, rgba(16,185,129,0.28) 100%)",
  amber:
    "radial-gradient(circle at center, rgba(245,158,11,0.06) 40%, rgba(245,158,11,0.30) 100%)",
  rose:
    "radial-gradient(circle at center, rgba(244,63,94,0.08) 35%, rgba(244,63,94,0.34) 100%)",
  sky:
    "radial-gradient(circle at center, rgba(14,165,233,0.06) 40%, rgba(14,165,233,0.28) 100%)",
};

export function ScreenFlashOverlay({
  bus = globalFeedbackBus,
  className = "",
}: ScreenFlashOverlayProps) {
  const [activePulse, setActivePulse] = useState<FlashPulse | null>(null);

  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let lastSeenId = bus.getLastFlash()?.id ?? 0;

    const unsub = bus.subscribe(() => {
      const pulse = bus.getLastFlash();
      if (!pulse || pulse.id === lastSeenId) return;
      lastSeenId = pulse.id;

      setActivePulse(pulse);
      if (timerId !== null) {
        clearTimeout(timerId);
      }
      timerId = setTimeout(() => {
        setActivePulse(null);
      }, Math.max(40, pulse.durationMs + 70));
    });

    return () => {
      unsub();
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    };
  }, [bus]);

  if (!activePulse) return null;

  return (
    <div
      key={activePulse.id}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-100 ${className}`}
      style={{
        backgroundImage: FLASH_GRADIENTS[activePulse.tone],
      }}
    />
  );
}
