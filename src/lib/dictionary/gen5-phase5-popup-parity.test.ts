import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { getConfusableGroup } from "./confusables-lexicon";
import {
  extractActiveReadingSentence,
  resolvePopupOfflineMeaning,
  resolvePopupOfflineSentenceFa,
} from "./reading-popup-parity";
import { OFFLINE_TRANSLATE_BADGE_LABEL } from "./tiny-translate-fallback";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const MICRO_FONT_RE = /text-\[(?:8|8\.5|9|9\.5|10|10\.5)px\]/;

const PHASE5_FILES = [
  "src/lib/dictionary/reading-popup-parity.ts",
  "src/components/book/lookup/lookup-confusables-strip.tsx",
  "src/components/book/lookup/lookup-offline-meaning-card.tsx",
  "src/components/book/lookup/lookup-meaning-tab.tsx",
  "src/components/book/lookup/lookup-verb-and-srs-cards.tsx",
  "src/components/book/lookup/use-lookup-popover-data.ts",
  "src/components/book/lookup/lookup-popover.tsx",
];

describe("Gen 5 Phase 5 — Reading Popup Parity (Confusables, Common Mistakes, Sentence Mining & TinyTranslate)", () => {
  it("extracts the exact active reading sentence with accurate word spans and abbreviation safety", () => {
    const para =
      "Dr. Alavi visited the wildlife reserve yesterday. We must protect endangered animals before they disappear. Thank you very much!";
    const hit = extractActiveReadingSentence(para, ["protected", "protect"]);
    assert.ok(hit, "must extract sentence containing target word");
    assert.equal(hit!.en, "We must protect endangered animals before they disappear.");
    assert.equal(hit!.en.slice(hit!.spanStart, hit!.spanEnd).toLowerCase(), "protect");

    const abbr = extractActiveReadingSentence(para, ["visited"]);
    assert.ok(abbr?.en.startsWith("Dr. Alavi visited"), "must not split on Dr. abbreviation");

    const inflected = extractActiveReadingSentence("She quietly borrowed my notebook.", ["borrow"]);
    assert.equal(inflected?.en, "She quietly borrowed my notebook.");
    assert.equal(inflected?.en.slice(inflected.spanStart, inflected.spanEnd), "borrowed");
  });

  it("resolves offline TinyTranslate word meaning & bold-tagged reading sentence safely", async () => {
    const notReady = await resolvePopupOfflineMeaning({
      word: "serendipity",
      isOfflineReady: false,
      isSupported: true,
      translateOffline: async () => "نباید صدا زده شود",
    });
    assert.deepEqual(notReady, { ok: false, canDownloadOffline: true });

    const ready = await resolvePopupOfflineMeaning({
      word: "serendipity",
      isOfflineReady: true,
      translateOffline: async (text, src, tgt) => {
        assert.equal(text, "serendipity");
        assert.equal(src, "en");
        assert.equal(tgt, "fa");
        return "<b>خوش‌شانسی</b> تصادفی";
      },
    });
    assert.equal(ready.ok, true);
    if (ready.ok) {
      assert.equal(ready.meaningFa, "خوش‌شانسی تصادفی");
      assert.equal(ready.origin, "tinytranslate");
      assert.equal(ready.badgeLabel, OFFLINE_TRANSLATE_BADGE_LABEL);
    }

    let sentTagged = "";
    const sentRes = await resolvePopupOfflineSentenceFa({
      sentence: "We must protect endangered animals.",
      headword: "protect",
      isOfflineReady: true,
      translateOffline: async (text) => {
        sentTagged = text;
        return "ما باید از حیوانات در خطر <b>محافظت</b> کنیم<script>x</script>.";
      },
    });
    assert.ok(sentTagged.includes("<b>protect</b>"), "must wrap target word in <b> before offline translation");
    assert.equal(sentRes.ok, true);
    if (sentRes.ok) {
      assert.equal(sentRes.segments.some((s) => s.bold && s.text === "محافظت"), true);
      assert.equal(sentRes.segments.some((s) => s.text.includes("<script>")), false);
    }
  });

  it("wires Confusables, Common Mistakes, Sentence Mining -> SRS, and TinyTranslate into Reading Popup cleanly", () => {
    assert.ok(getConfusableGroup("borrow"), "confusables bank covers borrow/lend");
    assert.ok(getConfusableGroup("quiet"), "confusables bank covers quiet/quite");

    const meaningTab = readSrc("src/components/book/lookup/lookup-meaning-tab.tsx");
    assert.ok(meaningTab.includes("<LookupPedagogicalStrip"), "LookupMeaningTab renders pedagogical/common-mistake strip");
    assert.ok(meaningTab.includes("<LookupConfusablesStrip"), "LookupMeaningTab renders compact Confusables strip");
    assert.ok(meaningTab.includes("<LookupOfflineMeaningCard"), "LookupMeaningTab wires TinyTranslate offline fallback");

    const confStrip = readSrc("src/components/book/lookup/lookup-confusables-strip.tsx");
    assert.ok(confStrip.includes("onSelectWord(peer.word)"), "Confusables strip jumps via onSelectWord to feed popup backStack");

    const popoverData = readSrc("src/components/book/lookup/use-lookup-popover-data.ts");
    assert.ok(popoverData.includes("extractActiveReadingSentence"), "useLookupPopoverData extracts active reading sentence synchronously");

    const snippet = readSrc("src/components/book/lookup/lookup-verb-and-srs-cards.tsx");
    assert.ok(snippet.includes("<MineSentenceButton"), "QuickContextSnippet exposes Sentence Mining -> SRS button");
    assert.ok(snippet.includes("<PopupOfflineSentenceTranslateAction"), "QuickContextSnippet exposes offline sentence translate fallback");
    assert.equal(snippet.includes("dangerouslySetInnerHTML"), false, "no raw HTML injection");
  });

  it("enforces <= 200 line ceiling, Zero-Pill, and >= 11px typography across all Phase 5 files", () => {
    for (const rel of PHASE5_FILES) {
      const src = readSrc(rel);
      const lines = src.trimEnd().split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (max 200)`);
      assert.equal(MICRO_FONT_RE.test(src), false, `${rel} contains sub-11px font`);
      if (rel !== "src/components/book/lookup/lookup-popover.tsx") {
        assert.equal(src.includes("rounded-full"), false, `${rel} must obey Zero-Pill (no rounded-full)`);
      }
    }
  });
});
