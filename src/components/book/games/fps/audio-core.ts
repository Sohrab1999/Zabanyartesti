"use client";

import { getActiveSpeechState, speak, stopSpeaking } from "@/lib/speak";

/**
 * مدیریت AudioContext مشترک، کش بافرهای نویز پیش‌ساخته (`V6-OPT-6.1`)،
 * یکپارچه‌سازی با موتور مرکزی `speak.ts`، ویبره لمسی/گیم‌پد (`V6-OPT-6.3`) و گوینده تاکتیکی.
 */

let sharedAudioCtx: AudioContext | null = null;
const noiseBufferCache = new Map<string, AudioBuffer>();
const audioDisposeHooks = new Set<() => void>();
let hasConnectedGamepad = false;

export function registerAudioDisposeHook(hook: () => void): void {
  audioDisposeHooks.add(hook);
}

export function setConnectedGamepadFlag(connected: boolean): void {
  hasConnectedGamepad = connected;
}
export function getConnectedGamepadFlag(): boolean {
  return hasConnectedGamepad;
}
export function getNoiseBufferCacheSize(): number {
  return noiseBufferCache.size;
}
export function clearNoiseBufferCache(): void {
  noiseBufferCache.clear();
}

/** پر کردن آرایهٔ نمونهٔ نویز با پوش نمایی (برای شلیک سلاح‌ها) یا خطی (برای اسلاید) */
export function fillNoiseChannelData(
  data: Float32Array, sampleRate: number, dur: number, envelope: "exp" | "linear",
): void {
  const len = data.length;
  if (envelope === "exp") {
    const invTau = 1 / Math.max(1, sampleRate * (dur * 0.28));
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i * invTau);
  } else {
    const invLen = 1 / Math.max(1, len);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i * invLen);
  }
}

/** دریافت یا ساخت یک‌بارهٔ بافر نویز در کش به ازای کلید یکتا (`gun:<map>:<weapon>` یا `slide`) */
export function getOrCreateNoiseBuffer(
  ctx: Pick<AudioContext, "sampleRate" | "createBuffer">,
  cacheKey: string, dur: number, envelope: "exp" | "linear" = "exp",
): AudioBuffer {
  const key = `${cacheKey}:${ctx.sampleRate}`;
  const cached = noiseBufferCache.get(key);
  if (cached) return cached;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  fillNoiseChannelData(buffer.getChannelData(0), ctx.sampleRate, dur, envelope);
  noiseBufferCache.set(key, buffer);
  return buffer;
}

export function getAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/** بستن و آزادسازی ایمن AudioContext مشترک، پاکسازی کش بافرها و توقف صوت هنگام خروج از شوتر */
export function disposeAudioCtx(): void {
  stopSpeaking();
  for (const hook of audioDisposeHooks) {
    try { hook(); } catch { /* noop */ }
  }
  const ctx = sharedAudioCtx;
  sharedAudioCtx = null;
  noiseBufferCache.clear();
  if (!ctx) return;
  try {
    if (ctx.state !== "closed") void ctx.close().catch(() => {});
  } catch {
    /* noop */
  }
}

/** محاسبه خالص پن استریو [-1, +1] از موقعیت منبع نسبت به جهت دید */
export function computeStereoPan(
  srcX: number, srcZ: number, camX: number, camZ: number, yaw: number,
): number {
  const dx = srcX - camX;
  const dz = srcZ - camZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return 0;
  const rightDot = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / dist;
  return Math.max(-1, Math.min(1, rightDot));
}

export function connectWithPan(ctx: AudioContext, src: AudioNode, pan: number): void {
  const p = Math.max(-1, Math.min(1, Number.isFinite(pan) ? pan : 0));
  if (typeof ctx.createStereoPanner === "function" && Math.abs(p) > 0.01) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(p, ctx.currentTime);
    src.connect(panner);
    panner.connect(ctx.destination);
  } else {
    src.connect(ctx.destination);
  }
}

export function playTacticalAnnouncer(
  callout: "bullseye" | "unstoppable" | "aegis" | "boss" | "emp", isListeningMode = false,
): void {
  if (isListeningMode || typeof window === "undefined") return;
  if (getActiveSpeechState().playing) return;
  const phrases: Record<typeof callout, string> = {
    bullseye: "Bullseye!", unstoppable: "Unstoppable!", aegis: "Aegis Online!", boss: "Boss Incoming!", emp: "EMP Pulse!",
  };
  void speak(phrases[callout]);
}

/** ویبره لمسی برای موبایل + دسته بازی گیم‌پد با گارد اتصال (`V6-OPT-6.3`) */
export function haptic(pattern: number | number[]): void {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
    if (hasConnectedGamepad && typeof navigator !== "undefined" && typeof navigator.getGamepads === "function") {
      for (const pad of navigator.getGamepads()) {
        if (!pad || !pad.connected) continue;
        const actuator = (pad as unknown as {
          vibrationActuator?: {
            playEffect?: (type: string, params: { duration: number; strongMagnitude: number; weakMagnitude: number }) => Promise<void>;
          };
        }).vibrationActuator;
        if (actuator && typeof actuator.playEffect === "function") {
          const dur = Array.isArray(pattern) ? (pattern[0] ?? 40) : pattern;
          actuator.playEffect("dual-rumble", {
            duration: Math.min(250, Math.max(25, dur)), strongMagnitude: dur > 40 ? 0.65 : 0.35, weakMagnitude: 0.45,
          }).catch(() => {});
        }
      }
    }
  } catch {
    // نادیده بگیر
  }
}

export function speakText(text: string): void {
  if (typeof window === "undefined" || !text.trim()) return;
  void speak(text);
}

export function playScopeToggleSound(entering = true): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(entering ? 520 : 780, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 860 : 440, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // نادیده بگیر
  }
}
