"use client";

/**
 * افکت‌های صوتی اختصاصی شلیک و تعویض خشاب سلاح‌ها با آکوستیک محیطی
 * و استفاده از بانک بافرهای نویز پیش‌ساخته (`V6-OPT-6.1`).
 */

import { MapId, WeaponId } from "./types";
import { getAudioCtx, getOrCreateNoiseBuffer } from "./audio-core";

export const MAP_GUN: Record<
  MapId,
  { freq: number; decay: number; echo: number; echoDelay: number; tailFilterFreq: number }
> = {
  range: { freq: 1100, decay: 0.11, echo: 0.08, echoDelay: 0.06, tailFilterFreq: 1800 },
  arch: { freq: 820, decay: 0.16, echo: 0.28, echoDelay: 0.13, tailFilterFreq: 950 },
  snow: { freq: 1400, decay: 0.08, echo: 0.05, echoDelay: 0.05, tailFilterFreq: 2400 },
  dust: { freq: 950, decay: 0.12, echo: 0.14, echoDelay: 0.09, tailFilterFreq: 1300 },
  cyber: { freq: 1650, decay: 0.13, echo: 0.22, echoDelay: 0.11, tailFilterFreq: 2800 },
  orbital: { freq: 1450, decay: 0.14, echo: 0.24, echoDelay: 0.14, tailFilterFreq: 2100 },
  citadel: { freq: 780, decay: 0.18, echo: 0.32, echoDelay: 0.15, tailFilterFreq: 920 },
  nexus: { freq: 1580, decay: 0.15, echo: 0.26, echoDelay: 0.13, tailFilterFreq: 2500 },
};

export const WEAPON_GUN: Record<
  WeaponId,
  { pitchMult: number; decayMult: number; gainMult: number; punchFreq: number; subWave: OscillatorType }
> = {
  rifle: { pitchMult: 1.0, decayMult: 1.0, gainMult: 1.0, punchFreq: 160, subWave: "sawtooth" },
  smg: { pitchMult: 1.45, decayMult: 0.65, gainMult: 0.78, punchFreq: 230, subWave: "triangle" },
  shotgun: { pitchMult: 0.62, decayMult: 1.55, gainMult: 1.35, punchFreq: 95, subWave: "sawtooth" },
  sniper: { pitchMult: 0.85, decayMult: 1.4, gainMult: 1.25, punchFreq: 130, subWave: "square" },
};

export function playGunshot(
  hit: "correct" | "wrong" | "empty",
  mapId: MapId = "range",
  weaponId: WeaponId = "rifle",
): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const tone = MAP_GUN[mapId] ?? MAP_GUN.range;
    const wTone = WEAPON_GUN[weaponId] ?? WEAPON_GUN.rifle;
    const dur = Math.min(0.24, tone.decay * wTone.decayMult);

    const buffer = getOrCreateNoiseBuffer(ctx, `gun:${mapId}:${weaponId}`, dur, "exp");
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(tone.freq * wTone.pitchMult, now);
    filter.Q.setValueAtTime(weaponId === "shotgun" ? 0.7 : 1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28 * wTone.gainMult, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    if (tone.echo > 0.06) {
      const delay = ctx.createDelay(0.3);
      delay.delayTime.setValueAtTime(tone.echoDelay, now);
      const tailFilter = ctx.createBiquadFilter();
      tailFilter.type = "lowpass";
      tailFilter.frequency.setValueAtTime(tone.tailFilterFreq, now);
      const echoGain = ctx.createGain();
      echoGain.gain.setValueAtTime(tone.echo * 0.24, now);
      echoGain.gain.exponentialRampToValueAtTime(0.001, now + dur + tone.echoDelay + 0.08);
      filter.connect(delay);
      delay.connect(tailFilter);
      tailFilter.connect(echoGain);
      echoGain.connect(ctx.destination);
    }

    noise.start(now);
    noise.stop(now + dur);

    const punch = ctx.createOscillator();
    const punchGain = ctx.createGain();
    punch.type = wTone.subWave;
    punch.frequency.setValueAtTime(wTone.punchFreq, now);
    punch.frequency.exponentialRampToValueAtTime(38, now + dur * 0.85);
    punchGain.gain.setValueAtTime(0.22 * wTone.gainMult, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
    punch.connect(punchGain);
    punchGain.connect(ctx.destination);
    punch.start(now);
    punch.stop(now + dur * 0.9);

    if (mapId === "cyber" || mapId === "orbital" || weaponId === "sniper") {
      const zap = ctx.createOscillator();
      const zapGain = ctx.createGain();
      zap.type = "sine";
      zap.frequency.setValueAtTime(mapId === "cyber" ? 1900 : 1450, now);
      zap.frequency.exponentialRampToValueAtTime(260, now + 0.13);
      zapGain.gain.setValueAtTime(0.12, now);
      zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      zap.connect(zapGain);
      zapGain.connect(ctx.destination);
      zap.start(now);
      zap.stop(now + 0.14);
    }

    if (hit === "correct") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.22);
      g.gain.setValueAtTime(0.2, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.04);
      osc.stop(now + 0.29);
    } else if (hit === "wrong") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now + 0.03);
      osc.frequency.linearRampToValueAtTime(120, now + 0.25);
      g.gain.setValueAtTime(0.16, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.03);
      osc.stop(now + 0.28);
    }
  } catch {
    // نادیده بگیر
  }
}

export function playReloadSound(kind: "empty" | "reload"): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    if (kind === "empty") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else {
      const click1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      click1.type = "triangle";
      click1.frequency.setValueAtTime(310, now);
      click1.frequency.exponentialRampToValueAtTime(160, now + 0.09);
      g1.gain.setValueAtTime(0.16, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      click1.connect(g1);
      g1.connect(ctx.destination);
      click1.start(now);
      click1.stop(now + 0.11);

      const click2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      click2.type = "sawtooth";
      click2.frequency.setValueAtTime(420, now + 0.16);
      click2.frequency.exponentialRampToValueAtTime(760, now + 0.26);
      g2.gain.setValueAtTime(0.16, now + 0.16);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      click2.connect(g2);
      g2.connect(ctx.destination);
      click2.start(now + 0.16);
      click2.stop(now + 0.29);
    }
  } catch {
    // نادیده بگیر
  }
}
