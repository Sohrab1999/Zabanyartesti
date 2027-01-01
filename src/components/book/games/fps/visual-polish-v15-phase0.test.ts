/**
 * visual-polish-v15-phase0.test.ts — تست‌های واحد فاز ۰ (`FPS v15`):
 * - تفکیک `pbr-textures.ts` به `pbr-ground-textures.ts` و `pbr-props-textures.ts` + Barrel سازگار `<= 40` خط
 * - کش‌کردن و آزادسازی ایمن تمام بافت‌های رویه‌ای از طریق `disposeCachedPbrTextures()`
 * - گیت محیط توسعه در `PerfDebugOverlay` (پیش‌فرض مخفی و غیرفعال در `production`)
 * - رعایت سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های فاز ۰.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import {
  buildCratePbrTextures,
  buildGroundPbrTextures,
  buildHazardStripeTexture,
  buildWallPbrTextures,
  disposeCachedPbrTextures,
} from "./scene/pbr-textures";
import { PERF_DEBUG_TOGGLE_KEY, isPerfDebugAllowed } from "./scene/perf-debug-overlay";

const PHASE0_FILES = [
  "src/components/book/games/fps/scene/pbr-ground-textures.ts",
  "src/components/book/games/fps/scene/pbr-props-textures.ts",
  "src/components/book/games/fps/scene/pbr-textures.ts",
  "src/components/book/games/fps/scene/perf-debug-overlay.tsx",
  "src/components/book/games/fps/scene/fps-viewport-3d.tsx",
  "src/components/book/games/fps/visual-polish-v15-phase0.test.ts",
];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v15 Phase 0 — PBR Texture Split, Cache Disposal & Dev Profiler", () => {
  it("1. preserves cached PBR builders via barrel and cleanly disposes all cached bundles", () => {
    disposeCachedPbrTextures();

    const g1 = buildGroundPbrTextures(MAPS.range);
    const g2 = buildGroundPbrTextures(MAPS.range);
    const w1 = buildWallPbrTextures(MAPS.range);
    const c1 = buildCratePbrTextures();
    const h1 = buildHazardStripeTexture();

    assert.strictEqual(g1, g2, "Ground PBR bundle must remain cached per biome");
    assert.strictEqual(g1.map.colorSpace, THREE.SRGBColorSpace);
    assert.strictEqual(g1.bumpMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(w1.map.colorSpace, THREE.SRGBColorSpace);
    assert.strictEqual(c1.bumpMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(h1.colorSpace, THREE.SRGBColorSpace);

    const disposedCount = disposeCachedPbrTextures();
    assert.strictEqual(disposedCount, 4, "Should dispose 1 ground + 1 wall + 1 crate + 1 hazard texture");

    const gAfter = buildGroundPbrTextures(MAPS.range);
    assert.notStrictEqual(gAfter, g1, "Rebuilding after dispose must allocate a fresh texture bundle");
    disposeCachedPbrTextures();
  });

  it("2. gates PerfDebugOverlay strictly to non-production builds toggled by F3", () => {
    assert.strictEqual(PERF_DEBUG_TOGGLE_KEY, "F3");
    assert.strictEqual(isPerfDebugAllowed("production"), false);
    assert.strictEqual(isPerfDebugAllowed("development"), true);
    assert.strictEqual(isPerfDebugAllowed("test"), true);

    const viewportCode = readRepoFile("src/components/book/games/fps/scene/fps-viewport-3d.tsx");
    assert.match(viewportCode, /<PerfDebugOverlay\b/);
    assert.match(viewportCode, /disposeCachedPbrTextures\(\)/);
  });

  it("3. keeps barrel <= 40 lines and every Phase 0 module strictly <= 200 lines", () => {
    const barrelLines = readRepoFile("src/components/book/games/fps/scene/pbr-textures.ts").split("\n").length;
    assert.ok(barrelLines <= 40, `pbr-textures.ts barrel must stay <= 40 lines (got ${barrelLines})`);

    for (const rel of PHASE0_FILES) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
