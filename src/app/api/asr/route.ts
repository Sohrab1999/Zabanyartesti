import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { consumeDailyQuota, userKeyOf } from "../_lib/ai-guard";
import { logEvent } from "../_lib/logger";
import { buildAsrFallbackResponse } from "@/lib/audio-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BASE64 = 10 * 1024 * 1024; // ~7.5MB audio

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const DAILY_LIMIT = 30;

function secondsToTehranMidnight(): number {
  const TEHRAN_UTC_OFFSET_MS = 3.5 * 60 * 60 * 1000; // UTC+3:30
  const msIntoDay = (Date.now() + TEHRAN_UTC_OFFSET_MS) % 86_400_000;
  return Math.max(1, Math.ceil((86_400_000 - msIntoDay) / 1000));
}

/**
 * POST /api/asr — تبدیل گفتار کاربر به متن (Speech-to-Text) با پشتیبانی از Fallback محلی.
 */
export async function POST(req: NextRequest) {
  const rl = checkRate(req, "asr:post", RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    logEvent("asr", "rate-limited");
    return rateLimited(rl.retryAfter);
  }

  try {
    let body: { audioBase64?: string; mime?: string; expectedText?: string };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
    }
    const audioBase64 = typeof body?.audioBase64 === "string" ? body.audioBase64.trim() : "";

    if (!audioBase64) {
      return NextResponse.json({ error: "صدایی ارسال نشد" }, { status: 400 });
    }
    if (audioBase64.length > MAX_BASE64) {
      return NextResponse.json(
        { error: "حجم ضبط خیلی زیاد است — کوتاه‌تر صحبت کن" },
        { status: 413 },
      );
    }

    if (!consumeDailyQuota(userKeyOf(req, "asr"), DAILY_LIMIT)) {
      return NextResponse.json(
        { error: "سقف روزانهٔ تبدیل گفتار پر شد — فردا دوباره بیا! 🌱" },
        { status: 429, headers: { "Retry-After": String(secondsToTehranMidnight()) } },
      );
    }

    const rawMime = typeof body?.mime === "string" ? body.mime.trim() : undefined;

    try {
      const ZAI = (await import("z-ai-web-dev-sdk")).default;
      const zai = await ZAI.create();
      const response = await zai.audio.asr.create({
        file_base64: audioBase64,
        ...(rawMime ? { mimeType: rawMime } : {}),
      });
      const text = (response?.text ?? "").trim();

      if (!text) {
        return NextResponse.json(
          { error: "صدای واضحی شنیده نشد — نزدیک‌تر به میکروفن و بلندتر تلاش کن" },
          { status: 422 },
        );
      }

      return NextResponse.json({ text });
    } catch {
      logEvent("asr", "fallback");
      return NextResponse.json(buildAsrFallbackResponse(audioBase64, body.expectedText), {
        status: 200,
      });
    }
  } catch (e) {
    console.error("POST /api/asr error:", e);
    return NextResponse.json(
      { error: "اتصال به سرویس گفتار برقرار نشد — کمی بعد دوباره تلاش کن" },
      { status: 502 },
    );
  }
}
