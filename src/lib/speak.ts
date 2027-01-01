"use client";

import { useSyncExternalStore } from "react";
import { setVoiceDucking } from "@/components/book/games/kit/sound-engine";
import {
  buildTtsAudioKey, fetchCachedAudioBlob, getMemoryAudioUrl, setMemoryAudioUrl, storeAudioOffline,
} from "./speak-cloud-cache";
import { getBrowserVoiceCapabilities, resolveBrowserVoice } from "./speak-browser-voice";
import { applyPlaybackRate, notifySpeakError } from "./speak-feedback";
import { createSpeakSessionController, IDLE_SPEECH_STATE, type ActiveSpeechState } from "./speak-session";
import { tryPlayLocalSpeechTiers } from "./speak-local-tiers";
import { resolveAccentCloudVoice, type SpeakErrorCode, type VoiceAccent } from "./voice-helpers";
import { readAccentInternal, readEngineInternal, readSpeedInternal, subscribeVoiceSpeed } from "./voice-store";

export interface SpeakOptions {
  voice?: string;
  accent?: VoiceAccent;
  speed?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (code: SpeakErrorCode, message: string) => void;
}

interface CloudRunOpts {
  voice: string;
  accent: VoiceAccent;
  speed: number;
  seq: number;
  ac: AbortController;
  finish: () => void;
  onError?: (code: SpeakErrorCode, message: string) => void;
}

const session = createSpeakSessionController(setVoiceDucking);
subscribeVoiceSpeed((nextSpeed) => { session.setActivePlaybackRate(nextSpeed); });

export function stopSpeaking(): void { session.stopAll(); }
export function setActivePlaybackRate(speed: number): boolean { return session.setActivePlaybackRate(speed); }
export function getActiveSpeechState(): ActiveSpeechState { return session.getState(); }
export function subscribeSpeakSession(listener: () => void): () => void { return session.subscribe(listener); }
export function useActiveSpeechState(): ActiveSpeechState {
  return useSyncExternalStore(subscribeSpeakSession, getActiveSpeechState, () => IDLE_SPEECH_STATE);
}

function speakBrowser(
  text: string, speed: number, seq: number, onStart: () => void, finish: () => void, voice: SpeechSynthesisVoice,
): void {
  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = voice;
  utter.lang = voice.lang;
  utter.rate = Math.min(Math.max(speed, 0.5), 2);
  utter.pitch = 1;
  utter.onstart = () => { if (session.isCurrent(seq)) { setVoiceDucking(true); onStart(); } };
  utter.onend = finish;
  utter.onerror = finish;
  session.setUtterance(seq, utter);
  speechSynthesis.speak(utter);
}

async function tryBrowserFallback(text: string, o: CloudRunOpts): Promise<boolean> {
  const bv = await resolveBrowserVoice(o.accent);
  if (!session.isCurrent(o.seq) || o.ac.signal.aborted) return true;
  if (!bv) return false;
  speakBrowser(text, o.speed, o.seq, () => {}, o.finish, bv);
  return true;
}

async function speakCloud(text: string, o: CloudRunOpts): Promise<void> {
  const key = buildTtsAudioKey(o.voice, text);
  try {
    let blob: Blob | null = null;
    let cacheable = true;
    const memUrl = getMemoryAudioUrl(key);
    if (memUrl) blob = await (await fetch(memUrl, { signal: o.ac.signal })).blob();
    if (!blob) blob = await fetchCachedAudioBlob(key);
    if (!session.isCurrent(o.seq) || o.ac.signal.aborted) return;

    if (!blob) {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: o.ac.signal,
        body: JSON.stringify({ text, voice: o.voice, speed: 1 }),
      });
      if (!session.isCurrent(o.seq) || o.ac.signal.aborted) return;
      if (res.status === 429) {
        if (await tryBrowserFallback(text, o)) return;
        notifySpeakError("quota", res.headers.get("Retry-After") ?? undefined, o.onError);
        o.finish();
        return;
      }
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      if (res.headers.get("X-TTS-Fallback") === "browser-speech") {
        cacheable = false;
        if (await tryBrowserFallback(text, o)) return;
      } else {
        void storeAudioOffline(key, res.clone());
      }
      blob = await res.blob();
    }
    if (!session.isCurrent(o.seq) || o.ac.signal.aborted) return;

    const url = URL.createObjectURL(blob);
    if (cacheable) setMemoryAudioUrl(key, url);
    const audio = new Audio(url);
    applyPlaybackRate(audio, o.speed);
    session.setAudio(o.seq, audio);
    setVoiceDucking(true);
    const done = () => { if (!cacheable) URL.revokeObjectURL(url); o.finish(); };
    audio.onended = done;
    audio.onerror = done;
    await audio.play();
  } catch (e) {
    if (o.ac.signal.aborted || (e instanceof Error && e.name === "AbortError") || !session.isCurrent(o.seq)) {
      o.finish();
      return;
    }
    if (await tryBrowserFallback(text, o)) return;
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    notifySpeakError(offline ? "offline" : "unavailable", undefined, o.onError);
    o.finish();
  }
}

export async function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  const accent = opts.accent ?? readAccentInternal();
  const speed = opts.speed ?? readSpeedInternal();
  const voice = resolveAccentCloudVoice(accent, opts.voice);
  const { seq, ac, finish } = session.beginSession(opts.onEnd, text);
  setVoiceDucking(true);
  opts.onStart?.();

  if (await tryPlayLocalSpeechTiers(text, { accent, speed, seq, ac, finish, session })) return;
  if (!session.isCurrent(seq) || ac.signal.aborted) return;

  if (readEngineInternal() === "browser") {
    const bv = await resolveBrowserVoice(accent);
    if (!session.isCurrent(seq) || ac.signal.aborted) return;
    if (bv) {
      speakBrowser(text, speed, seq, () => opts.onStart?.(), finish, bv);
      return;
    }
  }
  await speakCloud(text, { voice, accent, speed, seq, ac, finish, onError: opts.onError });
}

export async function browserVoiceAvailable(accent?: VoiceAccent): Promise<boolean> {
  return (await resolveBrowserVoice(accent ?? readAccentInternal())) !== null;
}

export { getBrowserVoiceCapabilities, type ActiveSpeechState };
