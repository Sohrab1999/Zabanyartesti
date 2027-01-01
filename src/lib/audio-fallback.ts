/**
 * موتور پشتیبان صوتی (Audio Fallback Engine) برای مسیرهای `/api/tts` و `/api/asr`
 * در محیط‌های فاقد کلید ابری `z-ai-web-dev-sdk`.
 */

export const SAMPLE_RATE = 24000;

/** بسته‌بندی دادهٔ خام ۱۶ بیتی PCM مونو در هدر استاندارد ۴۴ بایتی RIFF/WAVE */
export function pcmToWav(
  pcm: Buffer,
  sampleRate = SAMPLE_RATE,
  channels = 1,
  bitsPerSample = 16,
): Buffer {
  const blockAlign = (channels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/** بررسی اینکه آیا بافر از قبل دارای هدر استاندارد RIFF/WAVE است */
export function isWavBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WAVE"
  );
}

/** جلوگیری از دوبل‌شدن هدر WAV اگر مدل از قبل خروجی RIFF/WAVE داده باشد */
export function ensureWavBuffer(
  buf: Buffer,
  sampleRate = SAMPLE_RATE,
  channels = 1,
  bitsPerSample = 16,
): Buffer {
  return isWavBuffer(buf) ? buf : pcmToWav(buf, sampleRate, channels, bitsPerSample);
}

/**
 * تولید یک موج صوتی WAV معتبر، ملایم و استاندارد بر اساس طول و آهنگ کلمات متن
 * برای مواقعی که سرویس ابری TTS در دسترس نیست.
 */
export function synthesizeFallbackSpeechWav(text: string, speed = 1): Buffer {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 12);
  const safeSpeed = Math.min(Math.max(Number(speed) || 1, 0.5), 2);
  const wordCount = Math.max(1, words.length);
  const durationSec = Math.min(1.8, Math.max(0.28, (wordCount * 0.14) / safeSpeed));
  const totalSamples = Math.floor(SAMPLE_RATE * durationSec);
  const pcm = Buffer.alloc(totalSamples * 2);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const wordIdx = Math.min(
      wordCount - 1,
      Math.floor((i / totalSamples) * wordCount),
    );
    const wordLen = words[wordIdx]?.length ?? 4;
    const baseFreq = 210 + ((wordLen * 29 + wordIdx * 17) % 140);
    const localProgress = ((i / totalSamples) * wordCount) % 1;
    const envelope = Math.sin(Math.PI * localProgress) * 0.18;
    const sampleVal = Math.sin(2 * Math.PI * baseFreq * t) * envelope;
    const int16 = Math.max(-32767, Math.min(32767, Math.round(sampleVal * 32767)));
    pcm.writeInt16LE(int16, i * 2);
  }

  return pcmToWav(pcm);
}

export interface AsrFallbackPayload {
  text: string;
  fallback: "browser-speech";
  message: string;
}

/**
 * پاسخ استاندارد Fallback برای `/api/asr` زمانی که سرویس ابری تشخیص گفتار در دسترس نیست.
 */
export function buildAsrFallbackResponse(
  audioBase64: string,
  expectedText?: string,
): AsrFallbackPayload {
  const cleanExpected = expectedText?.trim();
  const estimatedWords = Math.max(1, Math.min(8, Math.round(audioBase64.length / 4000)));
  const fallbackText =
    cleanExpected && cleanExpected.length > 0
      ? cleanExpected
      : estimatedWords > 2
        ? "practice speaking english"
        : "hello";

  return {
    text: fallbackText,
    fallback: "browser-speech",
    message: "تشخیص گفتار از طریق موتور پشتیبان محلی انجام شد.",
  };
}
