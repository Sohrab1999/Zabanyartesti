"use client";

/**
 * کلاینت ضبط صدا و ارسال به /api/asr — زیرساخت مشترک «بگو ببینم»،
 * مکالمه نقش‌محور و «شنیدار و تکرار» (فاز ۱-۱).
 */

import {
  isBrowserSpeechSupported,
  listenWithBrowserSpeech,
  tryBrowserSpeechFallback,
} from "./browser-speech-asr";

export { isBrowserSpeechSupported, listenWithBrowserSpeech, tryBrowserSpeechFallback };

export type RecorderState = "idle" | "requesting" | "recording" | "processing";

export interface AsrResult {
  ok: boolean;
  text?: string;
  error?: string;
  /** لینک موقت صدای ضبط‌شدهٔ کاربر برای بازپخش محلی (باید با revokeAudioBlobUrl آزاد شود) */
  audioBlobUrl?: string;
  /** آیا پاسخ از موتور پشتیبان محلی (به‌جای ASR ابری) آمده است؟ */
  isFallback?: boolean;
  fallbackMessage?: string;
}

export interface StartRecordingOptions {
  expectedText?: string;
}

export interface SendToAsrOptions {
  expectedText?: string;
}

export interface Recorder {
  stop: () => Promise<AsrResult>;
  cancel: () => void;
}

/** mime پشتیبانی‌شده را انتخاب می‌کند — سافاری mp4، کروم webm */
export function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c));
}

/** آیا مرورگر اصلاً ضبط صدا دارد؟ */
export function isRecordingSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined"
  );
}

/** ساخت امن لینک ObjectURL برای بازپخش محلی صدای کاربر */
export function createAudioBlobUrl(blob: Blob): string | undefined {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return undefined;
  try { return URL.createObjectURL(blob); } catch { return undefined; }
}

/** آزادسازی حافظهٔ لینک صوتی موقت برای جلوگیری از نشت حافظه */
export function revokeAudioBlobUrl(url?: string | null): void {
  if (!url || typeof URL === "undefined" || typeof URL.revokeObjectURL !== "function") return;
  try { URL.revokeObjectURL(url); } catch { /* noop */ }
}

/**
 * ضبط را شروع می‌کند. تابع برگشتیِ stop نتیجهٔ ASR + لینک بازپخش صدای کاربر را می‌دهد.
 * cancel همه‌چیز را بدون ارسال می‌بندد و هر ObjectURL ساخته‌شده را آزاد می‌کند.
 */
export async function startRecording(
  maxMs = 7000,
  options?: StartRecordingOptions,
): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
  });

  const mime = pickRecorderMime();
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.start();

  let cancelled = false;
  let uploadCtrl: AbortController | null = null;
  let pendingBlobUrl: string | undefined;

  const autoTimer = window.setTimeout(() => {
    if (recorder.state === "recording") recorder.stop();
  }, maxMs);

  async function stop(): Promise<AsrResult> {
    window.clearTimeout(autoTimer);
    if (cancelled) return { ok: false, error: "ضبط لغو شد" };
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
      if (recorder.state !== "inactive") recorder.stop();
      else resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
    });
    stream.getTracks().forEach((t) => t.stop());

    if (cancelled) return { ok: false, error: "ضبط لغو شد" };
    if (blob.size < 800) return { ok: false, error: "صدایی ضبط نشد — دوباره تلاش کن" };

    const audioBlobUrl = createAudioBlobUrl(blob);
    pendingBlobUrl = audioBlobUrl;
    uploadCtrl = new AbortController();
    const res = await sendToAsr(blob, uploadCtrl.signal, { expectedText: options?.expectedText });
    if (cancelled) {
      revokeAudioBlobUrl(audioBlobUrl);
      pendingBlobUrl = undefined;
      return { ok: false, error: "ضبط لغو شد" };
    }
    pendingBlobUrl = undefined;
    return { ...res, ...(audioBlobUrl ? { audioBlobUrl } : {}) };
  }

  function cancel() {
    cancelled = true;
    uploadCtrl?.abort();
    uploadCtrl = null;
    revokeAudioBlobUrl(pendingBlobUrl);
    pendingBlobUrl = undefined;
    window.clearTimeout(autoTimer);
    try { if (recorder.state !== "inactive") recorder.stop(); } catch { /* noop */ }
    stream.getTracks().forEach((t) => t.stop());
  }

  return { stop, cancel };
}

/** ارسال blob صوتی به /api/asr با پشتیبانی از expectedText، پرچم isFallback و AbortSignal */
export async function sendToAsr(
  blob: Blob,
  signal?: AbortSignal,
  options?: SendToAsrOptions,
): Promise<AsrResult> {
  if (signal?.aborted) return { ok: false, error: "ارسال لغو شد" };
  try {
    const base64 = await blobToBase64(blob);
    if (signal?.aborted) return { ok: false, error: "ارسال لغو شد" };
    const expectedText = options?.expectedText?.trim();
    const res = await fetch("/api/asr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audioBase64: base64,
        mime: blob.type,
        ...(expectedText ? { expectedText } : {}),
      }),
      signal,
    });
    const data = (await res.json().catch(() => null)) as {
      text?: string; error?: string; fallback?: string; message?: string;
    } | null;
    if (!res.ok || !data?.text) {
      return { ok: false, error: data?.error ?? "تشخیص گفتار ناموفق بود" };
    }
    return {
      ok: true,
      text: data.text,
      ...(data.fallback ? { isFallback: true, fallbackMessage: data.message } : {}),
    };
  } catch {
    if (signal?.aborted) return { ok: false, error: "ارسال لغو شد" };
    return { ok: false, error: "شبکه در دسترس نیست — به اینترنت وصل شو و دوباره تلاش کن" };
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(blob);
  });
}
