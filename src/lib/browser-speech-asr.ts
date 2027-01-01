"use client";

/**
 * لایهٔ اختیاری تشخیص گفتار محلی مرورگر (Web Speech API) به‌عنوان پشتیبان رایگان
 * هنگام عدم دسترسی به سرویس ابری `/api/asr`.
 */

interface SpeechRecognitionAlternativeLike {
  transcript?: string;
}

interface SpeechRecognitionResultLike {
  0?: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results?: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev?: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/** آیا مرورگر از Web Speech API (SpeechRecognition) پشتیبانی می‌کند؟ */
export function isBrowserSpeechSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

/**
 * گوش دادن یک‌باره با Web Speech API مرورگر (انگلیسی) با پشتیبانی از timeout و AbortSignal.
 * در صورت نبود پشتیبانی، خطا یا سکوت، `null` برمی‌گرداند تا به مسیرهای دیگر آسیب نزند.
 */
export function listenWithBrowserSpeech(
  timeoutMs = 7000,
  signal?: AbortSignal,
  lang = "en-US",
  onErrorCode?: (code: string) => void,
): Promise<string | null> {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor || signal?.aborted) return Promise.resolve(null);

  return new Promise<string | null>((resolve) => {
    let settled = false;
    let transcript = "";
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      try { rec.abort(); } catch { /* noop */ }
      resolve(value && value.trim() ? value.trim() : null);
    };

    const onAbort = () => finish(null);
    signal?.addEventListener("abort", onAbort, { once: true });

    const timer = window.setTimeout(() => {
      try { rec.stop(); } catch { /* noop */ }
      finish(transcript || null);
    }, Math.max(2000, timeoutMs));

    rec.onresult = (ev) => {
      const list = ev.results;
      if (!list) return;
      const chunks: string[] = [];
      for (let i = 0; i < list.length; i += 1) {
        const txt = list[i]?.[0]?.transcript?.trim();
        if (txt) chunks.push(txt);
      }
      if (chunks.length > 0) transcript = chunks.join(" ");
    };
    rec.onerror = (ev) => {
      if (ev?.error) onErrorCode?.(ev.error);
      finish(transcript || null);
    };
    rec.onend = () => finish(transcript || null);

    try {
      rec.start();
    } catch {
      finish(null);
    }
  });
}

/** تلاش اختیاری تشخیص گفتار محلی از طریق Web Speech API مرورگر هنگام نبود سرویس ابری */
export async function tryBrowserSpeechFallback(
  timeoutMs = 7000,
  signal?: AbortSignal,
): Promise<{ ok: boolean; text?: string; error?: string; isFallback?: boolean; fallbackMessage?: string }> {
  if (!isBrowserSpeechSupported()) {
    return { ok: false, error: "مرورگر از تشخیص گفتار محلی پشتیبانی نمی‌کند" };
  }
  const text = await listenWithBrowserSpeech(timeoutMs, signal);
  if (!text) return { ok: false, error: "صدایی از طریق مرورگر شنیده نشد" };
  return {
    ok: true,
    text,
    isFallback: true,
    fallbackMessage: "تشخیص گفتار از طریق موتور محلی مرورگر انجام شد.",
  };
}
