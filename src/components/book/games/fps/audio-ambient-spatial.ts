"use client";

/**
 * audio-ambient-spatial.ts — کنترلر صدای محیطی سه‌بعدی رویه‌ای با `Web Audio PannerNode` (`FPS v15 Phase 4`).
 * احترام کامل به Mute، قفل اولیهٔ `AudioContext`، Pause و آزادسازی کامل هنگام خروج.
 */

import type { MapId, SceneBridge } from "./types";
import { getAudioCtx, getOrCreateNoiseBuffer, registerAudioDisposeHook } from "./audio-core";
import {
  WATERFALL_AUDIO_POS,
  computeDistanceAttenuation,
  resolveAmbientProfileForMap,
  type AmbientProfile,
} from "./audio-ambient-profiles";
import { attachRangeNodes, attachWindNodes } from "./audio-ambient-nodes";

export { WATERFALL_AUDIO_POS, computeDistanceAttenuation, resolveAmbientProfileForMap };
export type { AmbientProfile };

interface ActiveGraph {
  mapId: MapId;
  masterGain: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
  panner: PannerNode | null;
  waterfallGainNode: GainNode | null;
  profile: AmbientProfile;
}

let activeGraph: ActiveGraph | null = null;
let lastMuted = false;
let lastPaused = false;

function teardownGraph(graph: ActiveGraph | null): void {
  if (!graph) return;
  for (const s of graph.sources) {
    try { s.stop(); } catch { /* noop */ }
    try { s.disconnect(); } catch { /* noop */ }
  }
  for (const n of graph.nodes) {
    try { n.disconnect(); } catch { /* noop */ }
  }
}

export function stopAmbientSpatial(): void {
  const prev = activeGraph;
  activeGraph = null;
  teardownGraph(prev);
}

registerAudioDisposeHook(stopAmbientSpatial);

function applyMasterGain(ctx: AudioContext, graph: ActiveGraph): void {
  const target = lastMuted || lastPaused ? 0 : 1;
  try {
    graph.masterGain.gain.cancelScheduledValues?.(ctx.currentTime);
    graph.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  } catch {
    graph.masterGain.gain.value = target;
  }
}

function buildGraph(ctx: AudioContext, mapId: MapId): ActiveGraph | null {
  const profile = resolveAmbientProfileForMap(mapId);
  if (profile.kind === "none") return null;
  const masterGain = ctx.createGain();
  masterGain.gain.value = lastMuted || lastPaused ? 0 : 1;
  masterGain.connect(ctx.destination);
  const sources: AudioScheduledSourceNode[] = [];
  const nodes: AudioNode[] = [masterGain];
  let panner: PannerNode | null = null;
  let waterfallGainNode: GainNode | null = null;
  try {
    const noiseBuf = getOrCreateNoiseBuffer(ctx, "ambient-noise", 2.0, "linear");
    if (profile.kind === "range") {
      ({ panner, waterfallGainNode } = attachRangeNodes(ctx, noiseBuf, profile, masterGain, sources, nodes));
    } else {
      attachWindNodes(ctx, noiseBuf, profile, masterGain, sources, nodes);
    }
  } catch {
    teardownGraph({ mapId, masterGain, sources, nodes, panner, waterfallGainNode, profile });
    return null;
  }
  return { mapId, masterGain, sources, nodes, panner, waterfallGainNode, profile };
}

export function syncAmbientSpatial(params: {
  mapId: MapId;
  playing: boolean;
  paused: boolean;
  muted: boolean;
}): void {
  lastMuted = params.muted;
  lastPaused = params.paused;
  if (!params.playing || params.muted) {
    stopAmbientSpatial();
    return;
  }
  const ctx = getAudioCtx();
  if (!ctx || ctx.state === "closed") return;
  if (!activeGraph || activeGraph.mapId !== params.mapId) {
    stopAmbientSpatial();
    activeGraph = buildGraph(ctx, params.mapId);
  }
  if (activeGraph) applyMasterGain(ctx, activeGraph);
}

export function updateAmbientSpatialListener(bridge: Pick<SceneBridge, "pos" | "yaw">): void {
  if (!activeGraph || lastMuted || lastPaused) return;
  const ctx = getAudioCtx();
  if (!ctx || ctx.state !== "running") return;
  const { x: lx, z: lz } = bridge.pos;
  const listener = ctx.listener;
  if (listener?.positionX) {
    listener.positionX.value = lx;
    listener.positionY.value = 1.65;
    listener.positionZ.value = lz;
    if (listener.forwardX) {
      listener.forwardX.value = -Math.sin(bridge.yaw);
      listener.forwardY.value = 0;
      listener.forwardZ.value = -Math.cos(bridge.yaw);
    }
  }
  if (activeGraph.waterfallGainNode && !activeGraph.panner) {
    const atten = computeDistanceAttenuation(WATERFALL_AUDIO_POS[0], WATERFALL_AUDIO_POS[2], lx, lz);
    activeGraph.waterfallGainNode.gain.value = activeGraph.profile.waterfallGain * atten;
  }
}
