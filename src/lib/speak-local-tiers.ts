"use client";

import { setVoiceDucking } from "@/components/book/games/kit/sound-engine";
import { isPhononEligibleForSpeech, synthPhononWavBlob } from "./phonon-tts-client";
import { applyPlaybackRate } from "./speak-feedback";
import type { SpeakSessionController } from "./speak-session";
import { resolveStaticAudioUrl } from "./static-audio-manifest";
import type { VoiceAccent } from "./voice-helpers";

interface LocalTierOpts {
  accent: VoiceAccent;
  speed: number;
  seq: number;
  ac: AbortController;
  finish: () => void;
  session: SpeakSessionController;
}

function playBlobUrl(
  url: string,
  revokeOnEnd: boolean,
  o: LocalTierOpts,
): Promise<boolean> {
  const audio = new Audio(url);
  applyPlaybackRate(audio, o.speed);
  o.session.setAudio(o.seq, audio);
  setVoiceDucking(true);
  const done = () => {
    if (revokeOnEnd) URL.revokeObjectURL(url);
    o.finish();
  };
  audio.onended = done;
  audio.onerror = done;
  return audio.play().then(() => true).catch(() => {
    if (revokeOnEnd) URL.revokeObjectURL(url);
    return false;
  });
}

/**
 * اجرای لایه‌های محلی به ترتیب اولویت (قبل از مرورگر/سرور):
 * ۱. فایل صوتی ازپیش‌تولیدشده (`/audio/manifest.json`) — سریع‌ترین و بدون مصرف CPU/سقف روزانه
 * ۲. موتور عصبی آفلاین Phonon داخل مرورگر (اگر کاربر دانلود و فعال کرده باشد)
 */
export async function tryPlayLocalSpeechTiers(text: string, o: LocalTierOpts): Promise<boolean> {
  const staticUrl = await resolveStaticAudioUrl(o.accent, text);
  if (!o.session.isCurrent(o.seq) || o.ac.signal.aborted) return true;
  if (staticUrl) {
    const ok = await playBlobUrl(staticUrl, false, o);
    if (ok || !o.session.isCurrent(o.seq) || o.ac.signal.aborted) return true;
  }

  if (!(await isPhononEligibleForSpeech())) return false;
  if (!o.session.isCurrent(o.seq) || o.ac.signal.aborted) return true;

  const wav = await synthPhononWavBlob(text, o.accent, o.ac.signal);
  if (!o.session.isCurrent(o.seq) || o.ac.signal.aborted) return true;
  if (!wav) return false;

  const objectUrl = URL.createObjectURL(wav);
  const ok = await playBlobUrl(objectUrl, true, o);
  return ok;
}
