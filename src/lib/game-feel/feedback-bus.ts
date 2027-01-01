/**
 * گذرگاه رویداد یکپارچهٔ «حس بازی و ضرباهنگ» (`FeedbackBus`).
 * ترکیب هم‌زمان ۵ کانال (Trauma Shake، Hit-Stop، Squash & Stretch، Floating Popups و Screen Flash)
 * همراه با رعایت استاندارد WCAG 2.3.1 (حداکثر ۳ فلاش در هر پنجرهٔ ۱ ثانیه‌ای) و تنظیمات دسترس‌پذیری.
 */

import { FloatingPopupsStore } from "./floating-popups-store";
import { HitStopController } from "./hit-stop-controller";
import { addTrauma, DEFAULT_SHAKE_CONFIG, sampleTraumaShake, stepTraumaDecay } from "./trauma-math";
import {
  FeedbackEvent, FeedbackTier, FlashTone, GameFeelAccessibility, ShakeSample, TIER_PRESETS,
} from "./types";

export interface FlashPulse {
  id: number;
  tone: FlashTone;
  durationMs: number;
  timestampMs: number;
}

export type FeedbackSubscriber = (event: FeedbackEvent, tier: FeedbackTier) => void;

const REDUCED_MOTION_STORAGE_KEY = "visionone:game-feel:reduced";

/** محاسبهٔ مختصات پرواز امتیاز از المان مبدأ (یا مرکز صفحه) به سمت شمارندهٔ هدر (`[data-hud-score="true"]`) */
export function hudFlyCoords(selector?: string): { originX: number; originY: number; targetX: number; targetY: number } {
  if (typeof window === "undefined") return { originX: 320, originY: 280, targetX: 320, targetY: 75 };
  const src = selector ? document.querySelector(selector)?.getBoundingClientRect() : undefined;
  const hud = document.querySelector('[data-hud-score="true"]')?.getBoundingClientRect();
  return {
    originX: src ? Math.round(src.left + src.width * 0.5) : Math.round(window.innerWidth * 0.5),
    originY: src ? Math.round(src.top + src.height * 0.5) : Math.round(window.innerHeight * 0.48),
    targetX: hud ? Math.round(hud.left + hud.width * 0.5) : Math.round(window.innerWidth * 0.5),
    targetY: hud ? Math.round(hud.top + hud.height * 0.5) : 72,
  };
}

export class FeedbackBus {
  private trauma = 0;
  private elapsedSec = 0;
  private flashId = 0;
  private flashTimestamps: number[] = [];
  private lastFlash: FlashPulse | null = null;
  private accessibility: GameFeelAccessibility = {
    shakeScale: 0.85,
    reduceMotion: false,
    reduceFlashing: false,
  };

  readonly hitStop = new HitStopController();
  readonly popups = new FloatingPopupsStore();
  private readonly subscribers = new Set<FeedbackSubscriber>();

  setAccessibility(partial: Partial<GameFeelAccessibility>): void {
    this.accessibility = { ...this.accessibility, ...partial };
    if (this.accessibility.reduceMotion) {
      this.trauma = 0;
      this.hitStop.reset();
    }
  }

  getAccessibility(): GameFeelAccessibility {
    return this.accessibility;
  }

  syncSavedAccessibility(): boolean {
    if (typeof window === "undefined") return this.accessibility.reduceMotion;
    try {
      const saved = window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY);
      if (saved === "1" || saved === "0") {
        const reduced = saved === "1";
        this.setAccessibility({ reduceMotion: reduced, reduceFlashing: reduced });
        return reduced;
      }
    } catch { /* ignore */ }
    return this.accessibility.reduceMotion;
  }

  toggleReducedMotion(): boolean {
    const next = !this.accessibility.reduceMotion;
    this.setAccessibility({ reduceMotion: next, reduceFlashing: next });
    if (typeof window !== "undefined") {
      try { window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, next ? "1" : "0"); } catch { /* ignore */ }
    }
    return next;
  }

  resolveTier(event: FeedbackEvent): FeedbackTier {
    if (event.tier) return event.tier;
    if (event.kind === "on_victory") return "large";
    if (event.kind === "on_combo" && (event.comboCount ?? 0) >= 3) return "large";
    if (event.kind === "on_error") return "medium";
    if ((event.scoreDelta ?? 0) >= 40) return "large";
    if ((event.scoreDelta ?? 0) >= 20) return "medium";
    return "small";
  }

  emit(event: FeedbackEvent, nowMs: number = Date.now()): FeedbackTier {
    const tier = this.resolveTier(event);
    const preset = TIER_PRESETS[tier];

    if (!this.accessibility.reduceMotion) {
      this.trauma = addTrauma(this.trauma, preset.traumaDelta);
      if (preset.hitStopMs > 0) this.hitStop.trigger(preset.hitStopMs, preset.hitStopScale, nowMs);
    }

    if (
      typeof event.originX === "number" &&
      typeof event.originY === "number" &&
      ((event.scoreDelta && event.scoreDelta !== 0) || (event.comboCount && event.comboCount >= 2))
    ) {
      const sign = (event.scoreDelta ?? 0) >= 0 ? "+" : "";
      const label = event.scoreDelta ? `${sign}${event.scoreDelta}` : `Combo ${event.comboCount}x`;
      const sublabel = event.scoreDelta && event.comboCount && event.comboCount >= 2 ? `${event.comboCount}x COMBO` : "";
      this.popups.spawn({
        label, sublabel, startX: event.originX, startY: event.originY,
        targetX: event.targetX, targetY: event.targetY,
        tone: event.flashTone ?? (event.kind === "on_error" ? "rose" : "emerald"), tier,
      });
    }

    if (preset.flashDurationMs > 0 && !this.accessibility.reduceFlashing) {
      this.tryTriggerFlash(
        event.flashTone ?? (event.kind === "on_error" ? "rose" : "emerald"),
        preset.flashDurationMs,
        nowMs,
      );
    }

    for (const sub of this.subscribers) sub(event, tier);
    return tier;
  }

  stepFrame(dtSec: number): ShakeSample {
    const safeDt = Math.max(0, Math.min(0.1, dtSec));
    this.elapsedSec += safeDt;
    const effectiveScale = this.accessibility.reduceMotion ? 0 : this.accessibility.shakeScale;
    const sample = sampleTraumaShake(this.trauma, this.elapsedSec, DEFAULT_SHAKE_CONFIG, effectiveScale);
    this.trauma = stepTraumaDecay(this.trauma, safeDt);
    this.popups.step(safeDt * 1000);
    return sample;
  }

  getTrauma(): number { return this.trauma; }
  getLastFlash(): FlashPulse | null { return this.lastFlash; }

  subscribe(fn: FeedbackSubscriber): () => void {
    this.subscribers.add(fn);
    return () => { this.subscribers.delete(fn); };
  }

  private tryTriggerFlash(tone: FlashTone, durationMs: number, nowMs: number): boolean {
    this.flashTimestamps = this.flashTimestamps.filter((t) => nowMs - t < 1000);
    if (this.flashTimestamps.length >= 3) return false;
    this.flashTimestamps.push(nowMs);
    this.flashId += 1;
    this.lastFlash = { id: this.flashId, tone, durationMs, timestampMs: nowMs };
    return true;
  }
}

export const globalFeedbackBus = new FeedbackBus();
