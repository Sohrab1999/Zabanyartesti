"use client";

/**
 * موتور موسیقی سنتزویو تعاملی (Procedural Adaptive Synthwave Engine)
 * مجهز به باس دائمی فیلتر و گین (`Persistent Synth Master Bus` — `V6-OPT-6.2`).
 */

import { getAudioCtx } from "./audio-core";

export interface SynthMasterBus {
  ctx: AudioContext;
  masterGain: GainNode;
  padFilter: BiquadFilterNode;
  bassFilter: BiquadFilterNode;
}

interface SynthState {
  timer: ReturnType<typeof setInterval> | null;
  step: number;
  combo: number;
  bossActive: boolean;
  enemyDanger: boolean;
  ducking: boolean;
  bus: SynthMasterBus | null;
}

const synthState: SynthState = {
  timer: null,
  step: 0,
  combo: 0,
  bossActive: false,
  enemyDanger: false,
  ducking: false,
  bus: null,
};

const BASS_NOTES = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
const ARP_NOTES = [220, 261.63, 329.63, 440, 329.63, 261.63, 392.0, 329.63];

/** ساخت یا بازیابی باس دائمی سینث‌ویو برای جلوگیری از ساخت فیلترهای تکراری در هر تیک ۲۴۰ms */
export function getOrCreateSynthMasterBus(ctx: AudioContext): SynthMasterBus {
  if (synthState.bus && synthState.bus.ctx === ctx) {
    return synthState.bus;
  }
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(synthState.ducking ? 0.18 : 1.0, ctx.currentTime);
  masterGain.connect(ctx.destination);

  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.setValueAtTime(420, ctx.currentTime);
  padFilter.connect(masterGain);

  const bassFilter = ctx.createBiquadFilter();
  bassFilter.type = "lowpass";
  bassFilter.frequency.setValueAtTime(280, ctx.currentTime);
  bassFilter.connect(masterGain);

  const bus: SynthMasterBus = { ctx, masterGain, padFilter, bassFilter };
  synthState.bus = bus;
  return bus;
}

function playSynthStep(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const step = synthState.step++;
    const bus = getOrCreateSynthMasterBus(ctx);

    // لایه ۱: Ambient Pad آرام در هر ۴ گام (متصل به bus.padFilter دائمی)
    if (step % 4 === 0) {
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = "triangle";
      const root = synthState.bossActive ? 98.0 : 110.0;
      pad.frequency.setValueAtTime(root, now);
      padGain.gain.setValueAtTime(0.035, now);
      padGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      pad.connect(padGain);
      padGain.connect(bus.padFilter);
      pad.start(now);
      pad.stop(now + 0.88);
    }

    // لایه ۲: Combo Pulse (در کمبو >= ۳ فعال می‌شود — متصل به bus.masterGain دائمی)
    if (synthState.combo >= 3) {
      const arp = ctx.createOscillator();
      const arpGain = ctx.createGain();
      arp.type = "sine";
      const note = ARP_NOTES[step % ARP_NOTES.length] ?? 220;
      arp.frequency.setValueAtTime(note, now);
      arpGain.gain.setValueAtTime(0.028, now);
      arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      arp.connect(arpGain);
      arpGain.connect(bus.masterGain);
      arp.start(now);
      arp.stop(now + 0.18);
    }

    // لایه ۳: Boss / Stalk Tension (متصل به bus.bassFilter دائمی)
    if (synthState.bossActive || synthState.enemyDanger) {
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = "sawtooth";
      const bNote = BASS_NOTES[step % BASS_NOTES.length] ?? 110;
      bass.frequency.setValueAtTime(bNote * 0.5, now);
      bassGain.gain.setValueAtTime(0.042, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      bass.connect(bassGain);
      bassGain.connect(bus.bassFilter);
      bass.start(now);
      bass.stop(now + 0.21);
    }
  } catch {
    // نادیده بگیر
  }
}

export function syncAdaptiveMusic(opts: {
  enabled: boolean;
  playing: boolean;
  paused: boolean;
  combo: number;
  bossActive: boolean;
  enemyDanger: boolean;
  ducking: boolean;
}): void {
  const duckChanged = synthState.ducking !== opts.ducking;
  synthState.combo = opts.combo;
  synthState.bossActive = opts.bossActive;
  synthState.enemyDanger = opts.enemyDanger;
  synthState.ducking = opts.ducking;

  if (duckChanged && synthState.bus) {
    try {
      const targetGain = opts.ducking ? 0.18 : 1.0;
      const now = synthState.bus.ctx.currentTime;
      if (typeof synthState.bus.masterGain.gain.setTargetAtTime === "function") {
        synthState.bus.masterGain.gain.setTargetAtTime(targetGain, now, 0.06);
      } else {
        synthState.bus.masterGain.gain.setValueAtTime(targetGain, now);
      }
    } catch {
      /* noop */
    }
  }

  const shouldRun = opts.enabled && opts.playing && !opts.paused;
  if (shouldRun && !synthState.timer) {
    synthState.timer = setInterval(playSynthStep, 240);
  } else if (!shouldRun && synthState.timer) {
    clearInterval(synthState.timer);
    synthState.timer = null;
  }
}

export function stopAdaptiveMusic(): void {
  if (synthState.timer) {
    clearInterval(synthState.timer);
    synthState.timer = null;
  }
}
