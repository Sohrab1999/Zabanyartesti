"use client";

/**
 * موتور صدای سینتِتیک بازی‌ها با معماری باس صوتی و `Voice Sidechain Ducking`
 * (فاز ۱-۱ نقشهٔ راه ارتقای نسل جدید ۱۵ بازی — اسکیل `audio-design`).
 *
 * معماری گراف صوتی:
 *   Oscillator -> ToneEnvelopeGain -> sfxBusGain (Ducking: 1.0 ↔ 0.28) -> masterGain -> ctx.destination
 */

import {
  applyPitchJitter,
  calcComboPitchMultiplier,
  JITTER_SOUNDS,
  RECIPES,
  VOICE_DUCK_GAIN,
  type GameSound,
  type ToneSpec,
} from "./sound-recipes";

export type { GameSound, ToneSpec } from "./sound-recipes";
export {
  applyPitchJitter,
  calcComboPitchMultiplier,
  COMBO_SCALE_SEMITONES,
  dbToLinear,
  VOICE_DUCK_DB,
  VOICE_DUCK_GAIN,
} from "./sound-recipes";

const MUTE_KEY = "visionone:sound-muted";
const CHANGE_EVENT = "visionone:sound-change";

let cachedMuted: boolean | null = null;
let voiceDucked = false;

function readMuted(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedMuted !== null) return cachedMuted;
  try {
    cachedMuted = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    cachedMuted = false;
  }
  return cachedMuted;
}

function writeMuted(v: boolean): void {
  cachedMuted = v;
  try {
    window.localStorage.setItem(MUTE_KEY, v ? "1" : "0");
  } catch {
    /* noop */
  }
  try {
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    /* noop */
  }
}

export function isSoundMuted(): boolean {
  return readMuted();
}

export function setSoundMuted(v: boolean): void {
  writeMuted(v);
}

export function toggleSoundMuted(): boolean {
  const v = !readMuted();
  writeMuted(v);
  return v;
}

export function subscribeSound(cb: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

// ── WebAudio Bus Graph (`Master <- SFX Bus`) ──

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxBusGain: GainNode | null = null;

type ACtor = new () => AudioContext;

function getAudioGraph(): { c: AudioContext; sfxBus: GainNode } | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC: ACtor | undefined =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: ACtor }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.92; // -0.7 dB headroom (جلوگیری از Clipping)
      sfxBusGain = ctx.createGain();
      sfxBusGain.gain.value = voiceDucked ? VOICE_DUCK_GAIN : 1.0;
      sfxBusGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    if (!sfxBusGain) return null;
    return { c: ctx, sfxBus: sfxBusGain };
  } catch {
    return null;
  }
}

/**
 * کاهش هوشمند صدای باس افکت‌ها هنگام پخش تلفظ انگلیسی (`Voice Sidechain Ducking`).
 * Attack سریع (`15ms`) هنگام شروع تلفظ و Release نرم (`320ms`) پس از پایان تلفظ.
 */
export function setVoiceDucking(active: boolean): void {
  voiceDucked = active;
  if (!ctx || !sfxBusGain) return;
  try {
    const now = ctx.currentTime;
    const target = active ? VOICE_DUCK_GAIN : 1.0;
    const rampSec = active ? 0.015 : 0.32;
    sfxBusGain.gain.cancelScheduledValues(now);
    sfxBusGain.gain.setValueAtTime(sfxBusGain.gain.value, now);
    sfxBusGain.gain.linearRampToValueAtTime(target, now + rampSec);
  } catch {
    /* noop */
  }
}

export function isVoiceDucked(): boolean {
  return voiceDucked;
}

function playTone(
  c: AudioContext,
  sfxBus: GainNode,
  spec: ToneSpec,
  base: number,
  pitchMult: number,
): void {
  const osc = c.createOscillator();
  const g = c.createGain();
  const t0 = base + spec.at;
  const peak = spec.gain ?? 0.12;
  osc.type = spec.type ?? "sine";
  osc.frequency.setValueAtTime(spec.freq * pitchMult, t0);
  if (spec.to) {
    osc.frequency.exponentialRampToValueAtTime(spec.to * pitchMult, t0 + spec.dur);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + spec.dur);
  osc.connect(g).connect(sfxBus);
  osc.start(t0);
  osc.stop(t0 + spec.dur + 0.02);
}

/** پخش افکت صوتی روی باس `SFX` با پشتیبانی از ضریب Pitch و لرزش تصادفی `±2%` */
export function playSound(
  name: GameSound,
  opts?: { pitchMultiplier?: number; jitter?: boolean },
): void {
  if (readMuted()) return;
  const graph = getAudioGraph();
  if (!graph) return;
  try {
    const base = Math.max(graph.c.currentTime, 0.01);
    const useJitter = opts?.jitter ?? JITTER_SOUNDS.has(name);
    const rawMult = opts?.pitchMultiplier ?? 1;
    const finalMult = useJitter ? applyPitchJitter(rawMult, 0.02) : rawMult;
    for (const spec of RECIPES[name]) {
      playTone(graph.c, graph.sfxBus, spec, base, finalMult);
    }
  } catch {
    /* noop */
  }
}

/** پخش صدای پاسخ درست با گام موسیقی بالارونده متناسب با زنجیرهٔ کمبو (`streak >= 1`) */
export function playComboSound(streak: number): void {
  const mult = calcComboPitchMultiplier(streak);
  playSound("correct", { pitchMultiplier: mult, jitter: true });
}
