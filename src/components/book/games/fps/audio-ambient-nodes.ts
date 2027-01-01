"use client";

/**
 * audio-ambient-nodes.ts — سازنده‌های گراف صوتی Web Audio برای آبشار، ریل قطار و باد (`FPS v15 Phase 4`).
 */

import { WATERFALL_AUDIO_POS, type AmbientProfile } from "./audio-ambient-profiles";

export function attachRangeNodes(
  ctx: AudioContext,
  noiseBuf: AudioBuffer,
  profile: AmbientProfile,
  masterGain: GainNode,
  sources: AudioScheduledSourceNode[],
  nodes: AudioNode[],
): { panner: PannerNode | null; waterfallGainNode: GainNode } {
  const wfSrc = ctx.createBufferSource();
  wfSrc.buffer = noiseBuf;
  wfSrc.loop = true;
  const wfFilter = ctx.createBiquadFilter();
  wfFilter.type = "lowpass";
  wfFilter.frequency.value = profile.filterFreq;
  wfFilter.Q.value = profile.filterQ;
  const wfGain = ctx.createGain();
  wfGain.gain.value = profile.waterfallGain;
  wfSrc.connect(wfFilter);
  wfFilter.connect(wfGain);

  let panner: PannerNode | null = null;
  if (typeof ctx.createPanner === "function") {
    panner = ctx.createPanner();
    panner.distanceModel = "inverse";
    panner.refDistance = 14;
    panner.maxDistance = 95;
    panner.rolloffFactor = 1.15;
    panner.positionX.value = WATERFALL_AUDIO_POS[0];
    panner.positionY.value = WATERFALL_AUDIO_POS[1];
    panner.positionZ.value = WATERFALL_AUDIO_POS[2];
    wfGain.connect(panner);
    panner.connect(masterGain);
    nodes.push(panner);
  } else {
    wfGain.connect(masterGain);
  }
  wfSrc.start();
  sources.push(wfSrc);
  nodes.push(wfFilter, wfGain);

  const railOsc = ctx.createOscillator();
  railOsc.type = "triangle";
  railOsc.frequency.value = 54;
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 1.65;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = profile.railGain * 0.45;
  const railGain = ctx.createGain();
  railGain.gain.value = profile.railGain;
  lfo.connect(lfoGain);
  lfoGain.connect(railGain.gain);
  railOsc.connect(railGain);
  railGain.connect(masterGain);
  railOsc.start();
  lfo.start();
  sources.push(railOsc, lfo);
  nodes.push(lfoGain, railGain);
  return { panner, waterfallGainNode: wfGain };
}

export function attachWindNodes(
  ctx: AudioContext,
  noiseBuf: AudioBuffer,
  profile: AmbientProfile,
  masterGain: GainNode,
  sources: AudioScheduledSourceNode[],
  nodes: AudioNode[],
): void {
  const windSrc = ctx.createBufferSource();
  windSrc.buffer = noiseBuf;
  windSrc.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = profile.filterFreq;
  filter.Q.value = profile.filterQ;
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.22;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 140;
  const gain = ctx.createGain();
  gain.gain.value = profile.baseGain;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  windSrc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  windSrc.start();
  lfo.start();
  sources.push(windSrc, lfo);
  nodes.push(filter, lfoGain, gain);
}
