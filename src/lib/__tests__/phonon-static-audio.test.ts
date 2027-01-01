import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  describeSpeedWordFa,
  formatSpeedBadgeFa,
} from "@/components/book/audio/voice-settings-helpers";
import { PHONON_VOICE_CATALOG, findPhononCatalogVoice } from "@/lib/phonon-voice-catalog";
import {
  buildStaticAudioLookupKey,
  hashStaticAudioKey,
  normalizeStaticAudioText,
  resetStaticAudioManifestCache,
  resolveStaticAudioUrl,
} from "@/lib/static-audio-manifest";
import { clampVoiceSpeed } from "@/lib/voice-store";

const ROOT = process.cwd();
const readRel = (rel: string) => fs.readFileSync(path.resolve(ROOT, rel), "utf8");

test("Phonon + Static Audio: هش قطعی یکسان و مستقل از فاصله/حروف بزرگ", () => {
  assert.equal(normalizeStaticAudioText("  Knowledge   Opens "), "knowledge opens");
  assert.equal(hashStaticAudioKey("uk", "  Protect "), hashStaticAudioKey("uk", "protect"));
  assert.notEqual(hashStaticAudioKey("uk", "protect"), hashStaticAudioKey("us", "protect"));
  assert.match(hashStaticAudioKey("uk", "protect"), /^[0-9a-f]{16}$/);
});

test("Phonon + Static Audio: resolveStaticAudioUrl مانیفست را امن می‌خواند و مسیر .. را رد می‌کند", async () => {
  const key = buildStaticAudioLookupKey("uk", "wildlife");
  const badKey = buildStaticAudioLookupKey("us", "danger");
  const origWindow = (globalThis as { window?: unknown }).window;
  const origFetch = globalThis.fetch;

  (globalThis as unknown as { window: object }).window = {};
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        version: 1,
        model: "phonon-31m-en",
        files: { [key]: "uk/wildlife.opus", [badKey]: "../secret.wav" },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )) as unknown as typeof fetch;

  resetStaticAudioManifestCache();
  try {
    assert.equal(await resolveStaticAudioUrl("uk", "  Wildlife "), "/audio/uk/wildlife.opus");
    assert.equal(await resolveStaticAudioUrl("us", "danger"), null);
    assert.equal(await resolveStaticAudioUrl("uk", "missing-word"), null);
  } finally {
    resetStaticAudioManifestCache();
    globalThis.fetch = origFetch;
    if (origWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as unknown as { window: unknown }).window = origWindow;
  }
});

test("Phonon + Static Audio: حفاظت phonon-tts-v1 در sw.js، انطباق DS_CLEAN_ZERO و سقف خطوط", () => {
  const swSrc = readRel("public/sw.js");
  assert.ok(swSrc.includes('const PHONON_CACHE = "phonon-tts-v1";'));
  assert.ok(swSrc.includes("&& key !== PHONON_CACHE"));
  assert.ok(swSrc.includes('url.pathname.startsWith("/audio/") && url.pathname !== "/audio/manifest.json"'));

  assert.ok(fs.existsSync(path.resolve(ROOT, "scripts/export-audio-texts.ts")));
  assert.ok(fs.existsSync(path.resolve(ROOT, "scripts/generate-phonon-audio.py")));

  const uiSrc = readRel("src/components/book/audio/phonon-offline-section.tsx");
  assert.equal(uiSrc.includes("rounded-full"), false);
  assert.equal(uiSrc.includes("Sparkles"), false);
  assert.equal(uiSrc.includes("<Badge"), false);
  assert.equal(/text-\[(?:8|9|10)(?:\.\d+)?px\]/.test(uiSrc), false);

  const ceilings: Array<[string, number]> = [
    ["src/lib/static-audio-manifest.ts", 120],
    ["src/lib/phonon-tts-client.ts", 200],
    ["src/lib/speak-local-tiers.ts", 80],
    ["src/lib/speak.ts", 160],
    ["src/components/book/audio/voice-settings-panel.tsx", 150],
    ["src/components/book/audio/phonon-offline-section.tsx", 155],
  ];
  for (const [rel, max] of ceilings) {
    const lines = readRel(rel).trimEnd().split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (limit ${max})`);
  }

  assert.equal(clampVoiceSpeed(0.83), 0.85);
  assert.equal(clampVoiceSpeed(0.1), 0.5);
  assert.equal(clampVoiceSpeed(3), 2);
  assert.equal(formatSpeedBadgeFa(0.85), "۰.۸۵×");
  assert.equal(formatSpeedBadgeFa(1.35), "۱.۳۵×");
  assert.equal(describeSpeedWordFa(1.35), "سریع");
  assert.equal(PHONON_VOICE_CATALOG.filter((v) => v.accent === "uk").length, 6);
  assert.equal(PHONON_VOICE_CATALOG.filter((v) => v.accent === "us").length, 6);
  assert.equal(findPhononCatalogVoice("uk-maeve")?.name, "Maeve");
});
