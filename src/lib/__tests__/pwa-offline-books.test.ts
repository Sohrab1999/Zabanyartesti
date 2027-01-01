import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { extractCachedBookIdsFromUrls } from "../pwa-offline-books";

const ROOT = process.cwd();

test("extractCachedBookIdsFromUrls شناسهٔ کتاب‌های معتبر را یکتا استخراج و مقادیر نامعتبر را رد می‌کند", () => {
  const ids = extractCachedBookIdsFromUrls([
    "http://localhost:3000/?book=hill-intro",
    "http://localhost:3000/api/questions?book=hill-intro",
    "http://localhost:3000/?book=vision-one",
    "http://localhost:3000/?book=../bad",
    "http://localhost:3000/",
  ]);
  assert.deepEqual(ids, ["hill-intro", "vision-one"]);
});

test("public/manifest.webmanifest شامل فیلدهای استاندارد و ۳ میانبر shortcuts معتبر است", () => {
  const raw = fs.readFileSync(path.join(ROOT, "public/manifest.webmanifest"), "utf8");
  const manifest = JSON.parse(raw) as {
    id: string;
    short_name: string;
    shortcuts?: Array<{ name: string; url: string }>;
  };
  assert.equal(manifest.id, "/");
  assert.ok(manifest.short_name.length <= 12);
  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 3);
  assert.deepEqual(
    manifest.shortcuts?.map((s) => s.url),
    ["/?view=shelf", "/?view=review", "/?view=quiz"],
  );
});

test("public/offline.html دو-تم، بدون ایموجی/پالس و دارای دکمهٔ بازگشت به آخرین کتاب کش‌شده است", () => {
  const html = fs.readFileSync(path.join(ROOT, "public/offline.html"), "utf8");
  assert.equal(html.includes("🦉"), false);
  assert.equal(html.includes("📴"), false);
  assert.equal(html.includes("animation: pulse"), false);
  assert.equal(html.includes("این دوره"), false);
  assert.ok(html.includes("روی همین دستگاه"));
  assert.ok(html.includes('localStorage.getItem("visionone:theme")'));
  assert.ok(html.includes('localStorage.getItem("visionone:active-book")'));
  assert.ok(html.includes('localStorage.getItem("visionone:offline-queue")'));
  assert.ok(html.includes('href="/"'));
});

test("public/sw.js از CACHE_BOOK_BUNDLE، GET_CACHED_BOOKS و الگوی به‌روزرسانی امن پشتیبانی می‌کند", () => {
  const sw = fs.readFileSync(path.join(ROOT, "public/sw.js"), "utf8");
  assert.ok(sw.includes("resolveNavigationCacheKey"));
  assert.ok(sw.includes("CACHE_BOOK_BUNDLE"));
  assert.ok(sw.includes("GET_CACHED_BOOKS"));
  assert.ok(sw.includes("SKIP_WAITING"));
  assert.ok(sw.includes("!self.registration.active"));
  assert.ok(sw.includes("handleBuildAsset"));
});
