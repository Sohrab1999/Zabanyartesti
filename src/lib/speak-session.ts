/**
 * مدیر چرخهٔ عمر پخش صوت واحد (`speak-session.ts`) — فاز ۱.۲ و فاز ۴.
 * تضمین می‌کند `onEnd` پخش قبلی دقیقاً یک بار اجرا شود، تغییر آنی سرعت (`playbackRate`)
 * روی صوت ابری فعال بدون قطع پخش اعمال شود، و وضعیت پخش زنده به UI اطلاع‌رسانی گردد.
 */

import { applyPlaybackRate } from "./speak-feedback";

export interface ActiveSpeechState {
  playing: boolean;
  textPreview: string;
  engine: "browser" | "cloud" | null;
}

export interface SpeakSessionController {
  beginSession: (onEnd?: () => void, textPreview?: string) => { seq: number; ac: AbortController; finish: () => void };
  isCurrent: (seq: number) => boolean;
  setAudio: (seq: number, audio: HTMLAudioElement | null) => void;
  setUtterance: (seq: number, utter: SpeechSynthesisUtterance | null) => void;
  setActivePlaybackRate: (speed: number) => boolean;
  getState: () => ActiveSpeechState;
  subscribe: (listener: () => void) => () => void;
  stopAll: () => void;
  getSeq: () => number;
}

export const IDLE_SPEECH_STATE: ActiveSpeechState = Object.freeze({
  playing: false,
  textPreview: "",
  engine: null,
});

function formatSpeechPreview(raw?: string): string {
  const clean = (raw ?? "").replace(/\s+/g, " ").trim();
  return clean.length > 48 ? `${clean.slice(0, 47)}…` : clean;
}

export function createSpeakSessionController(
  onDuckChange: (active: boolean) => void = () => {},
): SpeakSessionController {
  let currentAudio: HTMLAudioElement | null = null;
  let currentUtterance: SpeechSynthesisUtterance | null = null;
  let currentAbort: AbortController | null = null;
  let currentOnEnd: (() => void) | null = null;
  let playSeq = 0;
  let snapshot: ActiveSpeechState = IDLE_SPEECH_STATE;
  const listeners = new Set<() => void>();

  function emitState(next: ActiveSpeechState) {
    if (snapshot.playing === next.playing && snapshot.textPreview === next.textPreview && snapshot.engine === next.engine) return;
    snapshot = next;
    listeners.forEach((cb) => { try { cb(); } catch { /* noop */ } });
  }

  function flushActiveOnEnd() {
    const cb = currentOnEnd;
    currentOnEnd = null;
    if (cb) { try { cb(); } catch { /* noop */ } }
  }

  function stopAll() {
    playSeq += 1;
    currentAbort?.abort();
    currentAbort = null;
    onDuckChange(false);

    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch { /* noop */ }
      currentAudio = null;
    }

    if (currentUtterance) {
      currentUtterance.onend = null;
      currentUtterance.onerror = null;
      currentUtterance = null;
    }

    try {
      if (typeof speechSynthesis !== "undefined" && speechSynthesis.speaking) speechSynthesis.cancel();
    } catch { /* noop */ }

    emitState(IDLE_SPEECH_STATE);
    flushActiveOnEnd();
  }

  function beginSession(onEnd?: () => void, textPreview?: string) {
    stopAll();
    const seq = playSeq;
    const ac = new AbortController();
    currentAbort = ac;
    currentOnEnd = onEnd ?? null;
    emitState({ playing: true, textPreview: formatSpeechPreview(textPreview), engine: null });

    const finish = () => {
      if (seq !== playSeq) return;
      currentAudio = null;
      currentUtterance = null;
      currentAbort = null;
      onDuckChange(false);
      emitState(IDLE_SPEECH_STATE);
      flushActiveOnEnd();
    };
    return { seq, ac, finish };
  }

  function setActivePlaybackRate(speed: number): boolean {
    if (!currentAudio) return false;
    try {
      applyPlaybackRate(currentAudio, speed);
      return true;
    } catch {
      return false;
    }
  }

  return {
    beginSession,
    isCurrent: (seq: number) => seq === playSeq,
    setAudio: (seq, audio) => {
      if (seq !== playSeq) return;
      currentAudio = audio;
      if (audio) emitState({ playing: true, textPreview: snapshot.textPreview, engine: "cloud" });
    },
    setUtterance: (seq, utter) => {
      if (seq !== playSeq) return;
      currentUtterance = utter;
      if (utter) emitState({ playing: true, textPreview: snapshot.textPreview, engine: "browser" });
    },
    setActivePlaybackRate,
    getState: () => snapshot,
    subscribe: (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    stopAll,
    getSeq: () => playSeq,
  };
}
