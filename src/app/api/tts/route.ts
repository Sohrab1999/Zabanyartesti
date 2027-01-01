import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { consumeDailyQuota, userKeyOf } from "../_lib/ai-guard";
import { logEvent } from "../_lib/logger";
import { ensureWavBuffer, isWavBuffer, synthesizeFallbackSpeechWav } from "@/lib/audio-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CACHE_DIR = path.join("/tmp", "vision-tts");
const MAX_INPUT = 1000;

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const DAILY_LIMIT = 60;

function secondsToTehranMidnight(): number {
  const TEHRAN_UTC_OFFSET_MS = 3.5 * 60 * 60 * 1000; // UTC+3:30
  const msIntoDay = (Date.now() + TEHRAN_UTC_OFFSET_MS) % 86_400_000;
  return Math.max(1, Math.ceil((86_400_000 - msIntoDay) / 1000));
}

function chunkText(text: string, maxLen = MAX_INPUT): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.match(/[^.!?]+[.!?]+/g) ?? [clean];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if ((current + s).length <= maxLen) {
      current += s;
    } else {
      if (current) chunks.push(current.trim());
      current = s;
    }
  }
  if (current) chunks.push(current.trim());
  return chunks.slice(0, 4);
}

async function generateChunk(
  text: string,
  voice: string,
  speed: number,
): Promise<Buffer> {
  const ZAI = (await import("z-ai-web-dev-sdk")).default;
  const zai = await ZAI.create();
  const response = await zai.audio.tts.create({
    input: text,
    voice,
    speed,
    response_format: "pcm",
    stream: false,
  });
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(new Uint8Array(arrayBuffer));
}

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "tts:post", RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    logEvent("tts", "rate-limited");
    return rateLimited(rl.retryAfter);
  }

  try {
    let body: { text?: string; voice?: string; speed?: number };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
    }
    const { text, voice = "jam", speed = 1 } = body ?? {};

    if (typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "متن خالی است" }, { status: 400 });
    }

    const safeVoice = ["tongtong", "chuichui", "xiaochen", "jam", "kazi", "douji", "luodo"].includes(voice)
      ? voice
      : "jam";
    const safeSpeed = Math.min(Math.max(Number(speed) || 1, 0.5), 2);

    const key = createHash("sha1")
      .update(`${safeVoice}|${safeSpeed}|${text.trim()}`)
      .digest("hex");
    const file = path.join(CACHE_DIR, `${key}.wav`);

    if (existsSync(file)) {
      const cached = readFileSync(file);
      return new NextResponse(new Uint8Array(cached), {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Content-Length": cached.length.toString(),
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    if (!consumeDailyQuota(userKeyOf(req, "tts"), DAILY_LIMIT)) {
      return NextResponse.json(
        { error: "سقف روزانهٔ روایت صوتی پر شد — فردا دوباره بیا! 🌱" },
        { status: 429, headers: { "Retry-After": String(secondsToTehranMidnight()) } },
      );
    }

    try {
      mkdirSync(CACHE_DIR, { recursive: true });
      const chunks = chunkText(text);
      const pcmParts: Buffer[] = [];
      for (const chunk of chunks) {
        pcmParts.push(await generateChunk(chunk, safeVoice, safeSpeed));
      }
      const rawAudio =
        pcmParts.length > 1 && pcmParts.every(isWavBuffer)
          ? Buffer.concat(pcmParts.map((part) => part.subarray(44)))
          : Buffer.concat(pcmParts);
      const audio = ensureWavBuffer(rawAudio);
      writeFileSync(file, audio);

      return new NextResponse(new Uint8Array(audio), {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Content-Length": audio.length.toString(),
          "Cache-Control": "public, max-age=86400",
        },
      });
    } catch {
      logEvent("tts", "fallback");
      const fallbackAudio = synthesizeFallbackSpeechWav(text.trim(), safeSpeed);
      return new NextResponse(new Uint8Array(fallbackAudio), {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Content-Length": fallbackAudio.length.toString(),
          "X-TTS-Fallback": "browser-speech",
        },
      });
    }
  } catch (e) {
    console.error("POST /api/tts error:", e);
    return NextResponse.json(
      { error: "خطا در تولید صوت" },
      { status: 500 },
    );
  }
}
