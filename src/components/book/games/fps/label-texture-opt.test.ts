/**
 * label-texture-opt.test.ts — تست‌های واحد فاز ۴ (`V6-OPT-4.1` · `V6-OPT-4.2` · `V6-OPT-4.3`)
 * راستی‌آزمایی حذف بازسازی بافت در لحظهٔ Aim، تنظیمات LinearFilter بدون Mipmap، استخر Canvas2D و پیش‌گرمایش سؤال بعدی.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  clearLabelTextureCache,
  getLabelTextureStats,
  makeLabelCacheKey,
  makeLabelTexture,
  prewarmQuestionTextures,
} from "./scene/targets";
import { updateTargetLabelMat } from "./scene/target-frame-logic";
import type { FpsQuestion } from "./types";

describe("V6-OPT-4.1 — Zero Texture Rebuild on Aim Toggle & Material Color Feedback", () => {
  it("makeLabelCacheKey and makeLabelTexture ignore aimed state and return identical texture reference", () => {
    clearLabelTextureCache(true);

    const keyIdle = makeLabelCacheKey("endangered", "کلید ۱", false);
    const texIdle = makeLabelTexture("endangered", "کلید ۱", false, false);
    const statsAfterSpawn = getLabelTextureStats();
    assert.strictEqual(statsAfterSpawn.textureBuildCount, 1);
    assert.strictEqual(statsAfterSpawn.canvasCreateCount, 1);

    // Sweeping reticle onto and off the target 20 times must perform ZERO texture builds or canvas creations
    for (let i = 0; i < 20; i++) {
      const texAimed = makeLabelTexture("endangered", "کلید ۱", true, false);
      const texUnAimed = makeLabelTexture("endangered", "کلید ۱", false, false);
      assert.strictEqual(texAimed, texIdle);
      assert.strictEqual(texUnAimed, texIdle);
    }

    const statsAfterAimSweep = getLabelTextureStats();
    assert.strictEqual(statsAfterAimSweep.textureBuildCount, 1);
    assert.strictEqual(statsAfterAimSweep.canvasCreateCount, 1);
    assert.ok(keyIdle.includes("endangered"));
  });

  it("updateTargetLabelMat tints material color in-place for aimed vs idle without touching map", () => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    updateTargetLabelMat(mat, false, false, false, false);
    assert.strictEqual(mat.color.getHex(), 0xe2e8f0);

    updateTargetLabelMat(mat, true, false, false, false);
    assert.strictEqual(mat.color.getHex(), 0xfef08a);

    updateTargetLabelMat(mat, true, true, false, false);
    assert.strictEqual(mat.color.getHex(), 0xffffff);

    updateTargetLabelMat(mat, false, false, true, false);
    assert.strictEqual(mat.color.getHex(), 0x6ee7b7);
  });
});

describe("V6-OPT-4.2 — LinearFilter without Mipmaps & Canvas2D Pool Recycling", () => {
  it("configures generateMipmaps = false and LinearFilter on all label textures", () => {
    clearLabelTextureCache(true);
    const tex = makeLabelTexture("habitat", "کلید ۲", false, false);
    assert.strictEqual(tex.generateMipmaps, false);
    assert.strictEqual(tex.minFilter, THREE.LinearFilter);
    assert.strictEqual(tex.magFilter, THREE.LinearFilter);
  });

  it("recycles canvases into canvasPool on clearLabelTextureCache so next game reuses canvases", () => {
    clearLabelTextureCache(true);
    makeLabelTexture("opt-A", "کلید ۱", false, false);
    makeLabelTexture("opt-B", "کلید ۲", false, false);
    makeLabelTexture("opt-C", "کلید ۳", false, false);
    makeLabelTexture("opt-D", "کلید ۴", false, false);

    const beforeClear = getLabelTextureStats();
    assert.strictEqual(beforeClear.canvasCreateCount, 4);
    assert.strictEqual(beforeClear.cacheSize, 4);

    // Clear cache without resetting counters -> 4 canvases returned to pool
    clearLabelTextureCache(false);
    const afterClear = getLabelTextureStats();
    assert.strictEqual(afterClear.cacheSize, 0);
    assert.strictEqual(afterClear.poolSize, 4);

    // Building 4 new textures reuses pooled canvases -> canvasCreateCount stays 4!
    makeLabelTexture("new-1", "کلید ۱", false, false);
    makeLabelTexture("new-2", "کلید ۲", false, false);
    makeLabelTexture("new-3", "کلید ۳", false, false);
    makeLabelTexture("new-4", "کلید ۴", false, false);
    const afterReuse = getLabelTextureStats();
    assert.strictEqual(afterReuse.canvasCreateCount, 4);
    assert.strictEqual(afterReuse.textureBuildCount, 8);
  });
});

describe("V6-OPT-4.3 — Next-Question Texture Pre-Warming", () => {
  it("prewarmQuestionTextures builds all 4 option textures ahead of time so question transition builds 0 textures", () => {
    clearLabelTextureCache(true);

    const nextQ: FpsQuestion = {
      lesson: 1,
      prompt: "شکارچی طبیعت",
      subPrompt: "واژهٔ انگلیسی متناظر را هدف بگیر",
      correct: "hunter",
      options: ["hunter", "farmer", "watcher", "keeper"],
    };

    const warmed = prewarmQuestionTextures(nextQ, "word-hunt");
    assert.strictEqual(warmed, 4);
    const afterPrewarm = getLabelTextureStats();
    assert.strictEqual(afterPrewarm.textureBuildCount, 4);

    // When the question becomes active and Target components request their textures, 0 new builds occur
    for (let i = 0; i < nextQ.options.length; i++) {
      makeLabelTexture(nextQ.options[i]!, `کلید ${i + 1}`, false, false);
      makeLabelTexture(nextQ.options[i]!, `کلید ${i + 1}`, true, false);
    }
    const afterActive = getLabelTextureStats();
    assert.strictEqual(afterActive.textureBuildCount, 4);
  });
});
