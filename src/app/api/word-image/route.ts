import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildWordImageFallbackBase64 } from "@/lib/dictionary/ai-lookup-fallback";
import { sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute } from "../_lib/ai-pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const DAILY_LIMIT = 10;
const CACHE_DIR = "/tmp/vision-wordimg";
const MAX_BASE64_CHARS = 6 * 1024 * 1024;

interface WordImageInput {
  word: string;
  meaning: string;
}

function cleanWord(input: unknown): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

function cleanMeaning(input: unknown): string {
  if (typeof input !== "string") return "";
  return input.replace(/\s+/g, " ").trim().slice(0, 80);
}

export type WordImageSource = "ai" | "fallback-card";

interface WordImageOutput {
  image: string;
  source: WordImageSource;
}

export const POST = createAiJsonRoute<WordImageInput, WordImageOutput>({
  guard: {
    key: "word-image:post",
    limit: 6,
    windowMs: 60_000,
    burst: { limit: 3, windowMs: 10_000 },
    maxBodyBytes: 8_192,
    logRoute: "word-image",
  },
  parseInput(raw) {
    const body = (raw ?? {}) as { word?: unknown; meaning?: unknown };
    const word = cleanWord(body.word);
    if (!word || !/^[A-Za-z][A-Za-z' \-]*$/.test(word)) {
      return {
        ok: false,
        error:
          "واژه را درست بنویس — فقط حروف انگلیسی، فاصله، خط تیره و آپاستروف مجاز است",
      };
    }
    return { ok: true, data: { word, meaning: cleanMeaning(body.meaning) } };
  },
  readCache({ word }) {
    try {
      mkdirSync(CACHE_DIR, { recursive: true });
      const cachePath = `${CACHE_DIR}/${sha1Of(word.toLowerCase())}.png`;
      if (existsSync(cachePath)) {
        const base64 = readFileSync(cachePath).toString("base64");
        if (base64.length > 0 && base64.length <= MAX_BASE64_CHARS) {
          return { image: base64, source: "ai" };
        }
      }
    } catch (fsErr) {
      console.error("word-image disk cache read failed:", fsErr);
    }
    return null;
  },
  writeCache({ word }, { image }) {
    try {
      writeFileSync(
        `${CACHE_DIR}/${sha1Of(word.toLowerCase())}.png`,
        Buffer.from(image, "base64"),
      );
    } catch (fsErr) {
      console.error("word-image disk cache write failed:", fsErr);
    }
  },
  quota: {
    scope: "word-image",
    limit: DAILY_LIMIT,
    error:
      "سقف روزانهٔ تصویرسازی حافظه پر شد (۱۰ تصویر) — فردا دوباره بیا! 🎨",
  },
  async runModel(zai, { word, meaning }) {
    const meaningLine = meaning ? ` (${meaning})` : "";
    const prompt = `Simple cute flat illustration for the English word "${word}"${meaningLine}, cheerful educational style for teenagers, bright green amber and teal color palette, clean minimal composition, no text, no letters, no watermark, high quality`;
    const response = await zai.images.generations.create({
      prompt,
      size: "1024x1024",
    });
    const base64 = response.data?.[0]?.base64 ?? "";
    if (!base64 || base64.length > MAX_BASE64_CHARS) {
      throw new Error("word-image model returned empty or oversized payload");
    }
    return { ok: true, data: { image: base64, source: "ai" } };
  },
  fallback: ({ word, meaning }) => ({
    image: buildWordImageFallbackBase64(word, meaning),
    source: "fallback-card",
  }),
  formatResponse: ({ image, source }, cached) =>
    cached ? { image, source, cached: true } : { image, source },
  emptyError: {
    message: "تصویر حافظه ساخته نشد — چند لحظه بعد دوباره تلاش کن",
  },
  serverError: {
    message: "خطا در ارتباط با تصویرساز حافظه — کمی بعد دوباره تلاش کن",
  },
  logLabel: "word-image",
});
