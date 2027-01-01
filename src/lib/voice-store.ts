"use client";

import { createPersistedStore } from "./persisted-store";
import type { VoiceAccent, VoiceEngine } from "./voice-helpers";

/**
 * استور تنظیمات پخش صوتی (موتور + سرعت + لهجه UK/US) در localStorage:
 * `visionone:voice-speed`، `visionone:voice-engine` و `visionone:voice-accent`.
 */

export const MIN_VOICE_SPEED = 0.5;
export const MAX_VOICE_SPEED = 2;
export const VOICE_SPEED_STEP = 0.05;
export type VoiceSpeed = number;
export type { VoiceAccent, VoiceEngine };

const EMPTY_SPEED: VoiceSpeed = 0.9;
const EMPTY_ENGINE: VoiceEngine = "browser";
const EMPTY_ACCENT: VoiceAccent = "uk";

/** مهار و گرد کردن سرعت روخوانی روی گام ۰٫۰۵ در بازهٔ امن [۰٫۵, ۲] */
export function clampVoiceSpeed(raw: number): VoiceSpeed {
  if (!Number.isFinite(raw)) return EMPTY_SPEED;
  const clamped = Math.min(Math.max(raw, MIN_VOICE_SPEED), MAX_VOICE_SPEED);
  return Number((Math.round(clamped / VOICE_SPEED_STEP) * VOICE_SPEED_STEP).toFixed(2));
}

const speedStore = createPersistedStore<VoiceSpeed>({
  key: "visionone:voice-speed",
  initial: EMPTY_SPEED,
  parse: (raw) => clampVoiceSpeed(Number(raw)),
  serialize: (val) => String(clampVoiceSpeed(val)),
});

const engineStore = createPersistedStore<VoiceEngine>({
  key: "visionone:voice-engine",
  initial: EMPTY_ENGINE,
  parse: (raw) => (raw === "cloud" || raw === "browser" ? raw : EMPTY_ENGINE),
  serialize: (val) => val,
});

const accentStore = createPersistedStore<VoiceAccent>({
  key: "visionone:voice-accent",
  initial: EMPTY_ACCENT,
  parse: (raw) => (raw === "uk" || raw === "us" ? raw : EMPTY_ACCENT),
  serialize: (val) => val,
});

export function readEngineInternal(): VoiceEngine { return engineStore.get(); }
export function readSpeedInternal(): VoiceSpeed { return speedStore.get(); }
export function readAccentInternal(): VoiceAccent { return accentStore.get(); }
export function setVoiceSpeed(s: VoiceSpeed): void { speedStore.set(clampVoiceSpeed(s)); }
export function subscribeVoiceSpeed(cb: (s: VoiceSpeed) => void): () => void {
  return speedStore.subscribe(() => cb(speedStore.get()));
}
export function setVoiceEngine(e: VoiceEngine): void { engineStore.set(e); }
export function setVoiceAccent(a: VoiceAccent): void { accentStore.set(a); }
export function useVoiceSpeed(): { speed: VoiceSpeed; setSpeed: (s: VoiceSpeed) => void } {
  return { speed: speedStore.useValue(), setSpeed: setVoiceSpeed };
}
export function useVoiceEngine(): { engine: VoiceEngine; setEngine: (e: VoiceEngine) => void } {
  return { engine: engineStore.useValue(), setEngine: setVoiceEngine };
}
export function useVoiceAccent(): { accent: VoiceAccent; setAccent: (a: VoiceAccent) => void } {
  return { accent: accentStore.useValue(), setAccent: setVoiceAccent };
}

export const VOICE_SPEED_OPTIONS: { value: VoiceSpeed; label: string; hint?: string }[] = [
  { value: 0.75, label: "آهسته", hint: "سرعت ۰.۷۵× — تلفظ شمرده و آموزشی برای یادگیری دقیق" },
  { value: 0.9, label: "شمرده", hint: "سرعت ۰.۹× — کمی آرام‌تر از مکالمهٔ روزمره" },
  { value: 1, label: "طبیعی", hint: "سرعت ۱× — سرعت استاندارد گویندهٔ بومی" },
  { value: 1.2, label: "سریع", hint: "سرعت ۱.۲× — مناسب مرور سریع و تقویت شنیدار" },
];

export const VOICE_ENGINE_OPTIONS: { value: VoiceEngine; label: string; hint: string }[] = [
  { value: "browser", label: "بومی مرورگر", hint: "صدای انگلیسی اصلی دستگاه — آفلاین و بدون محدودیت" },
  { value: "cloud", label: "سرور", hint: "صدای تولیدی سرور با کش آفلاین" },
];

export const VOICE_ACCENT_OPTIONS: {
  value: VoiceAccent;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  { value: "uk", label: "بریتیش UK", shortLabel: "UK", hint: "لهجهٔ استاندارد کتاب‌های درسی ایران (en-GB)" },
  { value: "us", label: "امریکن US", shortLabel: "US", hint: "لهجهٔ رایج آمریکایی (en-US)" },
];
