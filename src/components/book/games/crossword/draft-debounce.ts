// ─── زمان‌بند خالص Debounce برای ذخیرهٔ Draft با پشتیبانی از Flush و Cancel قطعی (PERF-002) ───

export const DRAFT_DEBOUNCE_MS = 300;

export interface DraftSaveSchedulerOptions<T> {
  delayMs?: number;
  onSave: (payload: T) => void;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
}

export interface DraftSaveScheduler<T> {
  schedule: (payload: T) => void;
  flush: (overridePayload?: T) => boolean;
  cancel: () => void;
  hasPending: () => boolean;
}

/**
 * زمان‌بند Debounce مستقل از React/DOM:
 * ذخیرهٔ متوالی حروف را در یک نوشتنِ `localStorage` پس از توقف کوتاه تجمیع می‌کند
 * و در رویدادهای خروج (`pagehide`، `visibilitychange`، خروج دستی یا unmount) با `flush()` آنی ذخیره می‌نماید.
 */
export function createDraftSaveScheduler<T>({
  delayMs = DRAFT_DEBOUNCE_MS,
  onSave,
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (id) => clearTimeout(id),
}: DraftSaveSchedulerOptions<T>): DraftSaveScheduler<T> {
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let pending: T | null = null;
  let hasQueued = false;

  const clearPendingTimer = () => {
    if (timerId !== null) {
      clearTimer(timerId);
      timerId = null;
    }
  };

  const cancel = () => {
    clearPendingTimer();
    pending = null;
    hasQueued = false;
  };

  const schedule = (payload: T) => {
    clearPendingTimer();
    pending = payload;
    hasQueued = true;
    timerId = setTimer(() => {
      timerId = null;
      if (!hasQueued) return;
      const toSave = pending as T;
      pending = null;
      hasQueued = false;
      onSave(toSave);
    }, delayMs);
  };

  const flush = (overridePayload?: T): boolean => {
    clearPendingTimer();
    if (overridePayload !== undefined) {
      pending = null;
      hasQueued = false;
      onSave(overridePayload);
      return true;
    }
    if (!hasQueued) return false;
    const toSave = pending as T;
    pending = null;
    hasQueued = false;
    onSave(toSave);
    return true;
  };

  return {
    schedule,
    flush,
    cancel,
    hasPending: () => hasQueued,
  };
}
