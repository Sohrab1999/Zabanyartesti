/**
 * turn-clock-store — مخزن فوق‌سبک تایمر دور خارج از state ریشهٔ بازی (فاز ۲.۱ نقشهٔ راه مار و پله).
 * اجازه می‌دهد تنها کامپوننت برگ (`TurnTimerBadge`) به تیک ۱ثانیه‌ای مشترک شود
 * و `BoardCanvas` و `QuestionDicePanel` در سکون کاربر صفر بار re-render شوند.
 */

export interface TurnClockStore {
  getSnapshot: () => number;
  subscribe: (listener: () => void) => () => void;
  set: (nextSecs: number) => void;
  tick: () => number;
  reset: (initialSecs?: number) => void;
  listenerCount: () => number;
}

export function createTurnClockStore(initialSecs = 0): TurnClockStore {
  let secs = Math.max(0, Math.floor(initialSecs));
  const listeners = new Set<() => void>();

  const emit = (): void => {
    listeners.forEach((cb) => cb());
  };

  return {
    getSnapshot: () => secs,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set: (nextSecs) => {
      const normalized = Math.max(0, Math.floor(nextSecs));
      if (normalized === secs) return;
      secs = normalized;
      emit();
    },
    tick: () => {
      secs += 1;
      emit();
      return secs;
    },
    reset: (next = 0) => {
      const normalized = Math.max(0, Math.floor(next));
      if (normalized === secs) return;
      secs = normalized;
      emit();
    },
    listenerCount: () => listeners.size,
  };
}
