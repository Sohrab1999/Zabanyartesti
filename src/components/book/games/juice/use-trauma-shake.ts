"use client";

/**
 * هوک واکنشی `useTraumaShake` متصل به `FeedbackBus`.
 * - حلقهٔ `requestAnimationFrame` فقط زمانی روشن می‌شود که `trauma > 0` یا پاپ‌آپ فعال وجود داشته باشد
 *   و پس از رسیدن به سکون، کاملاً متوقف می‌شود (مصرف CPU صفر در حالت سکون).
 * - کاملاً منطبق با قوانین React Compiler (`react-hooks/refs` و `react-hooks/set-state-in-effect`).
 */

import { useCallback, useEffect, useState } from "react";
import { FeedbackBus, globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import {
  FeedbackEvent,
  FeedbackTier,
  FloatingPopupItem,
  ShakeSample,
} from "@/lib/game-feel/types";

const REST_SHAKE: ShakeSample = {
  trauma: 0,
  shake: 0,
  offsetX: 0,
  offsetY: 0,
  rollRad: 0,
};

export interface TraumaShakeState {
  shake: ShakeSample;
  shakeTransform: string | undefined;
  popups: FloatingPopupItem[];
  hitStopActive: boolean;
  triggerFeel: (event: FeedbackEvent) => FeedbackTier;
}

export function useTraumaShake(bus: FeedbackBus = globalFeedbackBus): TraumaShakeState {
  const [shake, setShake] = useState<ShakeSample>(REST_SHAKE);
  const [popups, setPopups] = useState<FloatingPopupItem[]>([]);
  const [hitStopActive, setHitStopActive] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    bus.setAccessibility({ reduceMotion: mq.matches });
    const onChange = (e: MediaQueryListEvent) => {
      bus.setAccessibility({ reduceMotion: e.matches });
      if (e.matches) {
        setShake(REST_SHAKE);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [bus]);

  useEffect(() => {
    return bus.hitStop.subscribe((_scale, active) => {
      setHitStopActive(active);
    });
  }, [bus]);

  useEffect(() => {
    let rafId: number | null = null;
    let lastTimeMs = 0;

    const tick = (nowMs: number) => {
      const dtSec = lastTimeMs > 0 ? Math.min(0.05, (nowMs - lastTimeMs) / 1000) : 1 / 60;
      lastTimeMs = nowMs;

      const nextSample = bus.stepFrame(dtSec);
      const activePopups = bus.popups.getActive().map((item) => ({ ...item }));

      setShake(nextSample);
      setPopups(activePopups);

      if (bus.getTrauma() > 0.0005 || activePopups.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTimeMs = 0;
        setShake(REST_SHAKE);
      }
    };

    const startLoopIfIdle = () => {
      if (rafId === null && typeof window !== "undefined") {
        lastTimeMs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const unsub = bus.subscribe(() => {
      startLoopIfIdle();
    });

    if (bus.getTrauma() > 0 || bus.popups.getActive().length > 0) {
      startLoopIfIdle();
    }

    return () => {
      unsub();
      if (rafId !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [bus]);

  const triggerFeel = useCallback(
    (event: FeedbackEvent): FeedbackTier => bus.emit(event),
    [bus],
  );

  const shakeTransform =
    shake.shake > 0.0001
      ? `translate3d(${shake.offsetX.toFixed(2)}px, ${shake.offsetY.toFixed(2)}px, 0) rotate(${shake.rollRad.toFixed(4)}rad)`
      : undefined;

  return {
    shake,
    shakeTransform,
    popups,
    hitStopActive,
    triggerFeel,
  };
}
