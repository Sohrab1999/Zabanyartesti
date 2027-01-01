import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { clampPanOffset, formatZoomLabelFa, LIGHTBOX_ZOOM_SCALE } from "./lightbox-pan";
import { NOTE_STARTER_CHIPS } from "../components/book/lookup/inline-study-helpers";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const MICRO_FONT_RE = /text-\[(?:8|8\.5|9|9\.5|10|10\.5)px\]/;
const RAW_EMOJI_RE = /[📝🔑✏️💡⚠️🔗🌱📘📗📙📕📒📓]/u;

test("Phase 3.2: clampPanOffset bounds zoomed pan safely and formatZoomLabelFa renders Persian zoom labels", () => {
  assert.equal(LIGHTBOX_ZOOM_SCALE, 1.4);
  assert.equal(formatZoomLabelFa(false), "۱×");
  assert.equal(formatZoomLabelFa(true), "۱٫۴×");

  // Unzoomed always resets to (0, 0)
  assert.deepEqual(clampPanOffset(80, -60, 400, 400, 1), { x: 0, y: 0 });

  // Scale 1.4 on 400x400 container -> max offset = (0.4 * 400) / 2 = 80
  assert.deepEqual(clampPanOffset(50, -40, 400, 400, 1.4), { x: 50, y: -40 });
  assert.deepEqual(clampPanOffset(200, -150, 400, 400, 1.4), { x: 80, y: -80 });
  assert.deepEqual(clampPanOffset(Number.NaN, Number.POSITIVE_INFINITY, 400, 400, 1.4), { x: 0, y: 0 });
});

test("Phase 3.1: Zero <Badge>, zero sub-11px fonts, zero raw UI emojis across all lookup/* files and sentence-check route", () => {
  const lookupDir = path.join(ROOT, "src/components/book/lookup");
  const lookupFiles = fs
    .readdirSync(lookupDir)
    .filter((f) => /\.(ts|tsx)$/.test(f))
    .map((f) => `src/components/book/lookup/${f}`);

  for (const rel of lookupFiles) {
    const src = readSrc(rel);
    assert.equal(/<Badge\b/.test(src), false, `${rel} must not use <Badge> (Zero-Pill)`);
    assert.equal(MICRO_FONT_RE.test(src), false, `${rel} must not use sub-11px fonts`);
    assert.equal(RAW_EMOJI_RE.test(src), false, `${rel} must not contain raw UI emojis`);
    const lines = src.trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
  }

  for (const chip of NOTE_STARTER_CHIPS) {
    assert.equal(RAW_EMOJI_RE.test(chip.label), false, `chip ${chip.id} label must be emoji-free`);
    assert.equal(RAW_EMOJI_RE.test(chip.prefix), false, `chip ${chip.id} prefix must be emoji-free`);
  }

  const routeSrc = readSrc("src/app/api/sentence-check/route.ts");
  assert.equal(RAW_EMOJI_RE.test(routeSrc), false, "sentence-check route must not contain raw emojis");
});

test("Phase 3.1: Positive Persian copy, CTA hierarchy, and >=40px mobile touch targets", () => {
  const meaning = readSrc("src/components/book/lookup/lookup-meaning-tab.tsx");
  assert.equal(meaning.includes("یاد نگرفتم"), false, "remove negative copy 'یاد نگرفتم'");
  assert.ok(meaning.includes("ثبت یادگیری"), "use positive copy 'ثبت یادگیری'");
  assert.equal(meaning.includes("مرور SRS"), false, "replace jargon 'مرور SRS'");
  assert.ok(meaning.includes("سطح مرور"), "use natural copy 'سطح مرور'");
  assert.ok(meaning.includes("<MemoryImagePreview"), "wire MemoryImagePreview in LookupMeaningTab");
  assert.equal(meaning.includes("rounded-full"), false, "LookupMeaningTab must avoid rounded-full pills");

  for (const rel of [
    "src/components/book/lookup/word-note-section.tsx",
    "src/components/book/lookup/sentence-check-widget.tsx",
    "src/components/book/lookup/interactive-sentence-card.tsx",
    "src/components/book/lookup/cross-book-hit-item.tsx",
  ]) {
    const src = readSrc(rel);
    assert.ok(src.includes("min-h-10"), `${rel} must enforce min-h-10 (40px) touch targets on mobile`);
  }
});

test("Phase 3.2: VocabLightbox enforces 44px/40px controls, 2-row safe footer, zoom badge, pan/drag, and <=200 lines", () => {
  const lightbox = readSrc("src/components/book/atlas/vocab-lightbox.tsx");
  assert.ok(lightbox.includes("h-11 w-11 sm:h-10 sm:w-10"), "VocabLightbox controls must be 44px mobile / 40px desktop");
  assert.ok(lightbox.includes("data-zoom-level"), "VocabLightbox must display zoom level indicator");
  assert.ok(lightbox.includes("formatZoomLabelFa"), "VocabLightbox must format zoom label in Persian");
  assert.ok(lightbox.includes("onPointerDown={onStagePointerDown}"), "VocabLightbox must support drag/pan pointer events");
  assert.ok(lightbox.includes("clampPanOffset"), "VocabLightbox must clamp pan offsets");
  assert.equal(lightbox.includes("rounded-full"), false, "VocabLightbox must follow Zero-Pill discipline");
  assert.equal(MICRO_FONT_RE.test(lightbox), false, "VocabLightbox must not use sub-11px fonts");
  assert.ok(lightbox.trimEnd().split("\n").length <= 200, "vocab-lightbox.tsx must stay <= 200 lines");

  const preview = readSrc("src/components/book/lookup/memory-image-preview.tsx");
  assert.ok(preview.includes("<VocabLightbox"), "MemoryImagePreview must open image inside VocabLightbox");
  assert.ok(preview.includes("onDismiss"), "MemoryImagePreview must provide dismiss action");
  assert.ok(preview.trimEnd().split("\n").length <= 200, "memory-image-preview.tsx must stay <= 200 lines");

  const panLib = readSrc("src/lib/lightbox-pan.ts");
  assert.ok(panLib.trimEnd().split("\n").length <= 100, "lightbox-pan.ts must stay compact");
});
