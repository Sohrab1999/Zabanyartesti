"use client";

import { useEffect, useState } from "react";
import { useBook } from "./book-context";

/**
 * نبض اجتماعی چالش‌ها — تعداد پاسخ‌دهندگان، میانگین و بهترین دقت از سرور.
 * daily: آزمون‌های dailyِ امروز · weekly: آزمون‌های weekly از شنبهٔ آغازین هفته.
 * سبک و یک‌بار مصرف: فقط یک GET به /api/attempts — scoped به کتاب فعال.
 */

export interface Pulse {
  players: number;
  avg: number | null;
  best: number | null;
}

interface Pulses {
  daily: Pulse | null;
  weekly: Pulse | null;
}

const IDLE: Pulses = { daily: null, weekly: null };

export function usePulses(enabled = true): Pulses {
  const { bookId } = useBook();
  const [scoped, setScoped] = useState<{ bookId: string | null; data: Pulses }>({
    bookId: null,
    data: IDLE,
  });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const bump = () => setReloadTick((t) => t + 1);
    window.addEventListener("visionone:attempt-saved", bump);
    window.addEventListener("visionone:game-data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("visionone:attempt-saved", bump);
      window.removeEventListener("visionone:game-data", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !bookId) return;
    const reqBook = bookId;
    const ctrl = new AbortController();
    fetch(`/api/attempts?book=${encodeURIComponent(reqBook)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json().catch(() => null) : null))
      .then((d) => {
        if (ctrl.signal.aborted || !d) return;
        const next: Pulses = { daily: null, weekly: null };
        if (d.dailyPulse && typeof d.dailyPulse.players === "number") {
          next.daily = d.dailyPulse as Pulse;
        }
        if (d.weeklyPulse && typeof d.weeklyPulse.players === "number") {
          next.weekly = d.weeklyPulse as Pulse;
        }
        setScoped({ bookId: reqBook, data: next });
      })
      .catch(() => undefined);
    return () => {
      ctrl.abort();
    };
  }, [enabled, bookId, reloadTick]);

  if (!enabled || !bookId || scoped.bookId !== bookId) return IDLE;
  return scoped.data;
}

/** سازگاری با کدهای قبلی — فقط نبض چالش روزانه */
export function useDailyPulse(enabled = true): Pulse | null {
  return usePulses(enabled).daily;
}
