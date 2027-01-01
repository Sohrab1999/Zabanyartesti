import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  evaluateShadowingSpeech,
  formatMicErrorFa,
  getSilentLetterTip,
} from "./shadowing-matcher";

describe("Gen 4 Phase 2 · Step 2.3 — Pronunciation & Shadowing Practice", () => {
  it("scores exact matches at 100% ignoring punctuation and case", () => {
    const res = evaluateShadowingSpeech("She combed her hair!", "she combed her hair");
    assert.equal(res.score, 100);
    assert.equal(res.exactCount, 4);
    assert.equal(res.closeCount, 0);
    assert.equal(res.missedCount, 0);
    assert.ok(res.tokens.every((t) => t.status === "exact"));
  });

  it("aligns skipped and near-miss words accurately without shifting subsequent words", () => {
    const res = evaluateShadowingSpeech(
      "We must protect the natural environment today.",
      "we protect natural envirnment today",
    );
    const byWord = Object.fromEntries(res.tokens.map((t) => [t.target.toLowerCase(), t.status]));
    assert.equal(byWord.we, "exact");
    assert.equal(byWord.must, "missed");
    assert.equal(byWord.protect, "exact");
    assert.equal(byWord.the, "missed");
    assert.equal(byWord.natural, "exact");
    assert.equal(byWord.environment, "close");
    assert.equal(byWord.today, "exact");
    assert.ok(res.score > 55 && res.score < 85);
  });

  it("detects silent-letter words like comb and enough in both single-word and sentence targets", () => {
    const combTip = getSilentLetterTip("comb");
    assert.ok(combTip && combTip.includes("b"), "comb must surface silent-b tip");

    const enoughSentence = evaluateShadowingSpeech("We have enough time to finish.", "we have enough time");
    assert.ok(enoughSentence.silentLetterTip && enoughSentence.silentLetterTip.includes("gh"));
    assert.equal(enoughSentence.missedCount, 2);
  });

  it("formats browser microphone permission and hardware errors into clear Persian guidance", () => {
    const denied = Object.assign(new Error("Permission denied"), { name: "NotAllowedError" });
    assert.ok(formatMicErrorFa(denied).includes("دسترسی به میکروفون"));

    const missing = Object.assign(new Error("No device"), { name: "NotFoundError" });
    assert.ok(formatMicErrorFa(missing).includes("میکروفونی"));

    const busy = Object.assign(new Error("In use"), { name: "NotReadableError" });
    assert.ok(formatMicErrorFa(busy).includes("برنامهٔ دیگری"));
  });

  it("respects <=200 / <=180 line ceilings, Zero-Pill discipline, and UniversalEntryCard wiring", () => {
    const root = process.cwd();
    const limits: [string, number][] = [
      ["src/lib/dictionary/shadowing-matcher.ts", 200],
      ["src/components/book/dictionary/dict-shadowing-practice.tsx", 200],
      ["src/components/book/dictionary/universal-entry-card.tsx", 180],
    ];
    for (const [rel, maxLines] of limits) {
      const src = readFileSync(resolve(root, rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= maxLines, `${rel} exceeded ceiling (${lines} > ${maxLines})`);
      assert.equal(src.includes("rounded-full"), false, `${rel} must not contain rounded-full`);
    }

    const cardSrc = readFileSync(resolve(root, "src/components/book/dictionary/universal-entry-card.tsx"), "utf8");
    assert.ok(cardSrc.includes("DictShadowingPractice") && cardSrc.includes("تمرین تلفظ"));

    const widgetSrc = readFileSync(resolve(root, "src/components/book/dictionary/dict-shadowing-practice.tsx"), "utf8");
    assert.ok(widgetSrc.includes("listenWithBrowserSpeech") && widgetSrc.includes("startRecording"));
  });
});
