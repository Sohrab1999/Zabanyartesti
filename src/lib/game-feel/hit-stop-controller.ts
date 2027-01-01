/**
 * کنترلر مکث لحظه‌ای زمان واقعی (`Hit-Stop / Freeze Frame`)
 * مطابق الگوی اسکیل `game-feel`:
 * - استفاده از زمان واقعی (`nowMs`) مستقل از مقیاس زمان بازی (`timeScale`)
 * - محافظ تداخل ضربه‌های متوالی (`_hitStopId` / Last-Call-Wins) تا ضربهٔ جدیدتر
 *   توسط تایمر ضربهٔ قبلی زودهنگام قطع نشود.
 */

export type TimeScaleListener = (timeScale: number, active: boolean) => void;

export class HitStopController {
  private hitStopId = 0;
  private timeScale = 1.0;
  private resumeAtMs = 0;
  private timerHandle: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<TimeScaleListener>();

  /** دریافت مقیاس زمان فعلی (`1.0` در حالت عادی، مثلاً `0.05` در حین Hit-Stop) */
  getTimeScale(nowMs: number = Date.now()): number {
    if (this.timeScale < 1.0 && nowMs >= this.resumeAtMs) {
      this.restoreImmediate();
    }
    return this.timeScale;
  }

  /** آیا در حال حاضر فریز فعال است؟ */
  isActive(nowMs: number = Date.now()): boolean {
    return this.getTimeScale(nowMs) < 1.0;
  }

  /** محاسبهٔ دلتای زمان مقیاس‌یافته برای حلقهٔ فیزیک/انیمیشن */
  scaleDelta(rawDtSec: number, nowMs: number = Date.now()): number {
    return Math.max(0, rawDtSec) * this.getTimeScale(nowMs);
  }

  /**
   * فعال‌سازی Hit-Stop برای مدت `durationMs` (پیشنهادی: ۴۰ تا ۸۰ میلی‌ثانیه).
   * بازگردانی زمان با تایمر زمان واقعی انجام می‌شود و فقط جدیدترین شناسه مجاز به بازگردانی است.
   */
  trigger(
    durationMs: number = 55,
    slowScale: number = 0.05,
    nowMs: number = Date.now(),
  ): number {
    const clampedDuration = Math.max(0, Math.min(200, Math.trunc(durationMs)));
    if (clampedDuration <= 0) return this.hitStopId;

    this.hitStopId += 1;
    const myId = this.hitStopId;
    const targetScale = Math.max(0.01, Math.min(1, slowScale));

    this.timeScale = targetScale;
    this.resumeAtMs = Math.max(this.resumeAtMs, nowMs + clampedDuration);
    this.notify();

    if (this.timerHandle !== null) {
      clearTimeout(this.timerHandle);
      this.timerHandle = null;
    }

    this.timerHandle = setTimeout(() => {
      this.tryRestore(myId);
    }, clampedDuration);

    return myId;
  }

  /** بررسی و بازگردانی مقیاس زمان فقط در صورتی که شناسه متعلق به آخرین ضربه باشد */
  tryRestore(callerId: number): boolean {
    if (callerId !== this.hitStopId) {
      return false;
    }
    this.restoreImmediate();
    return true;
  }

  /** بازنشانی فوری مقیاس زمان به `1.0` */
  reset(): void {
    this.hitStopId += 1;
    this.restoreImmediate();
  }

  subscribe(listener: TimeScaleListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private restoreImmediate(): void {
    if (this.timerHandle !== null) {
      clearTimeout(this.timerHandle);
      this.timerHandle = null;
    }
    const changed = this.timeScale !== 1.0;
    this.timeScale = 1.0;
    this.resumeAtMs = 0;
    if (changed) {
      this.notify();
    }
  }

  private notify(): void {
    const active = this.timeScale < 1.0;
    for (const listener of this.listeners) {
      listener(this.timeScale, active);
    }
  }
}
