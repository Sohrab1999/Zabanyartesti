"use client";

/**
 * کامپوننت اتمیک `SquashStretchBox`
 * اعمال انیمیشن فنری با حفظ مساحت/حجم (`computeSquashScale` + `EaseOutBack`)
 * هنگام تغییر `pulseKey` یا فشردن المان (`triggerOnPress`).
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { computeSquashScale } from "@/lib/game-feel/trauma-math";
import { FeedbackTier, SquashSample, TIER_PRESETS } from "@/lib/game-feel/types";

export interface SquashStretchBoxProps {
  children: React.ReactNode;
  tier?: FeedbackTier;
  pulseKey?: string | number | boolean;
  triggerOnPress?: boolean;
  className?: string;
}

const REST_SCALE: SquashSample = { scaleX: 1, scaleY: 1 };

export function SquashStretchBox({
  children,
  tier = "medium",
  pulseKey,
  triggerOnPress = false,
  className = "",
}: SquashStretchBoxProps) {
  const [scale, setScale] = useState<SquashSample>(REST_SCALE);
  const rafRef = useRef<number | null>(null);
  const firstRenderRef = useRef<boolean>(true);

  const startPopAnimation = useCallback(
    (activeTier: FeedbackTier) => {
      if (typeof window === "undefined") return;
      if (
        globalFeedbackBus.getAccessibility().reduceMotion ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      const preset = TIER_PRESETS[activeTier];
      const durationMs = preset.squashDurationMs;
      const startTime = performance.now();

      const step = (nowMs: number) => {
        const elapsed = nowMs - startTime;
        const progress = Math.min(1, Math.max(0, elapsed / durationMs));
        const sample = computeSquashScale(progress, preset.squashX, preset.squashY);
        setScale(sample);

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setScale(REST_SCALE);
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [],
  );

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (pulseKey === undefined || pulseKey === false || pulseKey === "") {
      return;
    }
    startPopAnimation(tier);
  }, [pulseKey, tier, startPopAnimation]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerDown = useCallback(() => {
    if (triggerOnPress) {
      startPopAnimation(tier);
    }
  }, [triggerOnPress, tier, startPopAnimation]);

  const isScaled =
    Math.abs(scale.scaleX - 1) > 0.001 || Math.abs(scale.scaleY - 1) > 0.001;

  return (
    <div
      onPointerDown={triggerOnPress ? handlePointerDown : undefined}
      className={`will-change-transform ${className}`}
      style={
        isScaled
          ? {
              transform: `scale3d(${scale.scaleX.toFixed(3)}, ${scale.scaleY.toFixed(3)}, 1)`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
