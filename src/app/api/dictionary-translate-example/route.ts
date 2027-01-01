import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import {
  readCachedExampleTranslation,
  saveCachedExampleTranslation,
  validateTranslateExampleInput,
} from "@/lib/dictionary/example-translation-cache";
import { PERSIAN_RE } from "@/lib/dictionary/local-aggregator-suggest";
import { consumeDailyQuotaWithInfo, userKeyOf } from "../_lib/ai-guard";
import { buildQuotaHeaders, secondsToTehranMidnight } from "../_lib/ai-pipeline-helpers";
import { logEvent } from "../_lib/logger";
import { withApiGuard } from "../_lib/with-guard";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return geminiClient;
}

/**
 * کش خودترمیم‌شوندهٔ ترجمهٔ جمله‌های مثال (فاز ۴.۴):
 * ۱) خزانهٔ آفلاین -> ۲) کش RAM و پایگاه‌داده -> ۳) ترجمهٔ سرور با Gemini و ذخیرهٔ دائمی برای کاربران بعدی
 */
export const POST = withApiGuard(
  {
    key: "dict-example-translate:post",
    limit: 25,
    windowMs: 60_000,
    burst: { limit: 6, windowMs: 10_000 },
    maxBodyBytes: 4_096,
    logRoute: "dictionary-translate-example",
  },
  async (req: NextRequest) => {
    try {
      const body = await req.json().catch(() => null);
      const parsed = validateTranslateExampleInput(body);
      if (!parsed.ok) {
        return NextResponse.json({ error: parsed.error }, { status: 400 });
      }
      const { sentence, headword } = parsed;

      const fromVault = resolveExampleTranslationFa(sentence);
      if (fromVault) {
        return NextResponse.json({ fa: fromVault, cached: true, source: "vault" });
      }

      const fromCache = await readCachedExampleTranslation(sentence);
      if (fromCache) {
        return NextResponse.json({ fa: fromCache, cached: true, source: "cache" });
      }

      const quota = consumeDailyQuotaWithInfo(userKeyOf(req, "dict-example-translate"), 60);
      const quotaHeaders = buildQuotaHeaders({ remaining: quota.remaining, limit: quota.limit });
      if (!quota.allowed) {
        return NextResponse.json(
          { error: "سقف روزانهٔ ترجمهٔ خودکار جمله‌های جدید پر شده است؛ فردا دوباره تلاش کنید." },
          { status: 429, headers: { ...quotaHeaders, "Retry-After": String(secondsToTehranMidnight()) } },
        );
      }

      const ai = getGeminiClient();
      if (!ai) {
        return NextResponse.json(
          { error: "سرویس ترجمهٔ خودکار جمله‌های خارج از کتاب در این محیط فعال نیست." },
          { status: 503, headers: quotaHeaders },
        );
      }

      const prompt = headword
        ? `Target vocabulary word: "${headword}"\nEnglish example sentence: "${sentence}"`
        : `English example sentence: "${sentence}"`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: prompt,
        system_instruction:
          "You are an expert English-to-Persian educational translator for Iranian students. Translate the English example sentence into ONE natural, fluent, accurate Persian sentence using proper ZWNJ (نیم‌فاصله). Return ONLY JSON with key \"fa\".",
        generation_config: { thinking_level: "minimal" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              fa: { type: "string", description: "Natural, fluent Persian translation of the English sentence." },
            },
            required: ["fa"],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() ?? "";
      let fa = "";
      try {
        const obj = JSON.parse(rawText) as { fa?: unknown };
        if (typeof obj.fa === "string") fa = obj.fa.replace(CONTROL_CHARS_RE, " ").replace(/\s+/g, " ").trim();
      } catch {
        fa = "";
      }

      if (!fa || !PERSIAN_RE.test(fa)) {
        logEvent("dictionary-translate-example", "invalid-output");
        return NextResponse.json(
          { error: "ترجمهٔ معتبر فارسی دریافت نشد؛ لطفاً دوباره تلاش کنید." },
          { status: 502, headers: quotaHeaders },
        );
      }

      await saveCachedExampleTranslation(sentence, fa, headword);
      logEvent("dictionary-translate-example", "translated-and-cached");
      return NextResponse.json({ fa, cached: false, source: "ai" }, { headers: quotaHeaders });
    } catch (err) {
      console.error("POST /api/dictionary-translate-example error:", err);
      logEvent("dictionary-translate-example", "error");
      return NextResponse.json(
        { error: "خطا در ترجمهٔ جمله؛ لطفاً لحظاتی دیگر تلاش کنید." },
        { status: 502 },
      );
    }
  },
);
