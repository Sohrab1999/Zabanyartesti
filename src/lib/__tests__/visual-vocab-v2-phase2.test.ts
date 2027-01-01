import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { POST as wordImagePost } from "@/app/api/word-image/route";
import { buildWordImageFallbackBase64 } from "@/lib/dictionary/ai-lookup-fallback";
import {
  resolveMemoryImageSource,
  shouldSuppressFallbackForAtlasWord,
} from "@/hooks/use-word-memory-image";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function makeReq(body: unknown, ip: string): NextRequest {
  return new NextRequest("http://localhost:3000/api/word-image", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

test("فاز ۲.۱ و ۲.۲: تفکیک صادقانه source در /api/word-image و بازطراحی کارت SVG بدون علامت + پزشکی", async () => {
  const svgB64 = buildWordImageFallbackBase64("serendipity", "خوش‌شانسی غیرمنتظره");
  assert.ok(svgB64.startsWith("PHN2Zy"), "fallback must be valid SVG Base64");
  const decoded = Buffer.from(svgB64, "base64").toString("utf8");
  assert.equal(decoded.includes("M236 148h40M256 128v40"), false, "must not contain medical + cross path");
  assert.ok(decoded.includes("serendipity") && decoded.includes("خوش‌شانسی غیرمنتظره"));
  assert.ok(decoded.includes("کارت خلاصهٔ حافظه (آفلاین)"));

  const prevGemini = process.env.GEMINI_API_KEY;
  const prevZai = process.env.ZAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.ZAI_API_KEY;
  try {
    const uniqueWord = `altruism-${Date.now().toString(36).replace(/[0-9]/g, "c")}`;
    const res = await wordImagePost(makeReq({ word: uniqueWord, meaning: "نوع‌دوستی" }, "198.51.100.201"), {
      params: Promise.resolve({}),
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("X-AI-Fallback"), "pedagogical-local");
    const json = (await res.json()) as { image?: string; source?: string; fallback?: boolean };
    assert.equal(json.source, "fallback-card");
    assert.equal(json.fallback, true);
    assert.ok(typeof json.image === "string" && json.image.startsWith("PHN2Zy"));
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    if (prevZai !== undefined) process.env.ZAI_API_KEY = prevZai;
  }
});

test("فاز ۲.۳: تشخیص دقیق منبع تصویر و جلوگیری از نمایش کارت متنی فالبک روی واژه‌های تصویردار", () => {
  assert.equal(resolveMemoryImageSource({ image: "iVBORw0KGgo=", source: "ai" }), "ai");
  assert.equal(resolveMemoryImageSource({ image: "PHN2Zy123", source: "fallback-card" }), "fallback-card");
  assert.equal(resolveMemoryImageSource({ image: "PHN2Zy123" }), "fallback-card");
  assert.equal(resolveMemoryImageSource({ image: "iVBORw0=", fallback: true }), "fallback-card");
  assert.equal(resolveMemoryImageSource({ image: "iVBORw0=" }, "pedagogical-local"), "fallback-card");

  assert.equal(shouldSuppressFallbackForAtlasWord("fallback-card", true), true);
  assert.equal(shouldSuppressFallbackForAtlasWord("fallback-card", false), false);
  assert.equal(shouldSuppressFallbackForAtlasWord("ai", true), false);
  assert.equal(shouldSuppressFallbackForAtlasWord("ai", false), false);
});

test("فاز ۲.۴ و ۲.۵: اتصال صادقانه در LookupPopover، WordInspectorBody، UniversalEntryCard و سقف خطوط فایل‌ها", () => {
  const headerSrc = read("src/components/book/lookup/lookup-popover-header.tsx");
  assert.ok(headerSrc.includes("hasAtlasImage") && headerSrc.includes("تصویر جایگزین") && headerSrc.includes("ساخت تصویر حافظه"));

  const previewSrc = read("src/components/book/lookup/memory-image-preview.tsx");
  assert.ok(previewSrc.includes("کارت خلاصهٔ حافظه (بدون سرویس تصویرساز)"));
  assert.ok(previewSrc.includes('data-memory-source={isFallbackCard ? "fallback-card" : "ai"}'));

  const triggerSrc = read("src/components/book/atlas/memory-image-trigger.tsx");
  assert.ok(triggerSrc.includes("useShowImages") && triggerSrc.includes("useWordMemoryImage") && triggerSrc.includes("<MemoryImagePreview"));
  assert.equal(/Word Atlas|CC BY 4\.0|designfuchen/i.test(triggerSrc), false, "O4 compliance on MemoryImageTrigger");

  const inspectorSrc = read("src/components/book/vocab/word-inspector-body.tsx");
  assert.ok(inspectorSrc.includes("showImages && !atlas") && inspectorSrc.includes("<MemoryImageTrigger"));

  const dictCardSrc = read("src/components/book/dictionary/universal-entry-card.tsx");
  assert.ok(dictCardSrc.includes("!atlas") && dictCardSrc.includes("<MemoryImageTrigger"));

  const budgets: [string, number][] = [
    ["src/app/api/word-image/route.ts", 120],
    ["src/lib/dictionary/ai-lookup-fallback.ts", 170],
    ["src/hooks/use-word-memory-image.ts", 110],
    ["src/components/book/lookup/lookup-popover-header.tsx", 185],
    ["src/components/book/lookup/memory-image-preview.tsx", 120],
    ["src/components/book/lookup/lookup-popover.tsx", 160],
    ["src/components/book/lookup/lookup-meaning-tab.tsx", 195],
    ["src/components/book/lookup/use-lookup-popover-data.ts", 85],
    ["src/components/book/atlas/memory-image-trigger.tsx", 90],
    ["src/components/book/vocab/word-inspector-body.tsx", 165],
    ["src/components/book/dictionary/universal-entry-card.tsx", 180],
    ["src/lib/__tests__/visual-vocab-v2-phase2.test.ts", 150],
  ];
  for (const [rel, maxLines] of budgets) {
    const count = read(rel).trimEnd().split("\n").length;
    assert.ok(count <= maxLines, `${rel} has ${count} lines (budget <= ${maxLines})`);
  }
});
