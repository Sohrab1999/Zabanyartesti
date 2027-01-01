"use client";

import {
  inspectBrowserVoiceCapabilities,
  pickBestBrowserVoice,
  type BrowserVoiceCapabilities,
  type VoiceAccent,
} from "./voice-helpers";

/** انتخاب و کش صدای انگلیسی بومی مرورگر به تفکیک لهجهٔ `uk`/`us` با رویداد `voiceschanged`. */

const cachedByAccent: Partial<Record<VoiceAccent, SpeechSynthesisVoice | null>> = {};
let voicesResolved = false;
let changeListenerBound = false;

function ensureVoicesChangedListener(): void {
  if (changeListenerBound || typeof speechSynthesis === "undefined") return;
  changeListenerBound = true;
  try {
    speechSynthesis.addEventListener("voiceschanged", () => {
      cachedByAccent.uk = undefined;
      cachedByAccent.us = undefined;
      voicesResolved = true;
    });
  } catch {
    /* برخی مرورگرها addEventListener روی speechSynthesis ندارند */
  }
}

function waitForVoicesLoaded(): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === "undefined") return Promise.resolve([]);
  ensureVoicesChangedListener();

  const current = speechSynthesis.getVoices();
  if (current.length > 0 || voicesResolved) {
    voicesResolved = true;
    return Promise.resolve(current);
  }

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const done = () => {
      try { speechSynthesis.removeEventListener("voiceschanged", onChange); } catch { /* noop */ }
      window.clearTimeout(timer);
      voicesResolved = true;
      resolve(speechSynthesis.getVoices());
    };
    const onChange = () => {
      if (speechSynthesis.getVoices().length > 0) done();
    };
    const timer = window.setTimeout(done, 1000);
    try { speechSynthesis.addEventListener("voiceschanged", onChange); } catch { done(); }
  });
}

export function pickBrowserVoice(accent: VoiceAccent = "uk"): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === "undefined") return null;
  ensureVoicesChangedListener();
  const voices = speechSynthesis.getVoices();
  return voices.length ? pickBestBrowserVoice(voices, accent) : null;
}

export async function resolveBrowserVoice(
  accent: VoiceAccent = "uk",
): Promise<SpeechSynthesisVoice | null> {
  if (typeof speechSynthesis === "undefined") return null;
  ensureVoicesChangedListener();

  const cached = cachedByAccent[accent];
  if (cached && speechSynthesis.getVoices().includes(cached)) return cached;

  const picked = pickBestBrowserVoice(await waitForVoicesLoaded(), accent);
  cachedByAccent[accent] = picked;
  return picked;
}

export async function getBrowserVoiceCapabilities(): Promise<BrowserVoiceCapabilities> {
  return inspectBrowserVoiceCapabilities(await waitForVoicesLoaded());
}
