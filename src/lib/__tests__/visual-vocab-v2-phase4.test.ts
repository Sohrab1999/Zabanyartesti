import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildMemoryDeck, filterVisualVocabPool } from "../../components/book/games/memory/engine";
import { resolveWordAtlasMedia } from "../word-atlas/resolver";

const ROOT = process.cwd();
const readSrc = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("فاز ۴ — یکپارچه‌سازی بازی‌های بصری با هستهٔ مرکزی و DS_CLEAN_ZERO", () => {
  it("۱. filterVisualVocabPool و buildMemoryDeck فقط تطبیق دقیق/ریشه را می‌پذیرند (allowKeywordFallback: false)", () => {
    // اطمینان از اینکه عبارت چندکلمه‌ای با کلیدواژه در حالت پیش‌فرض تطبیق دارد اما در بازی حافظه رد می‌شود
    const keywordMatch = resolveWordAtlasMedia("save forest", { allowKeywordFallback: true });
    assert.equal(keywordMatch?.matchKind, "keyword");

    const pool = [
      { word: "tiger", meaning: "ببر" },
      { word: "forests", meaning: "جنگل‌ها" },
      { word: "save forest", meaning: "نجات جنگل" },
      { word: "protect nature", meaning: "حفظ طبیعت" },
      { word: "xyz-nonexistent-99", meaning: "ناموجود" },
    ];

    const visual = filterVisualVocabPool(pool).map((w) => w.word);
    assert.ok(visual.includes("tiger"));
    assert.ok(visual.includes("forests"));
    assert.equal(visual.includes("save forest"), false);
    assert.equal(visual.includes("protect nature"), false);
    assert.equal(visual.includes("xyz-nonexistent-99"), false);

    const deck = buildMemoryDeck(pool, "en-img");
    const tigerImg = deck.find((c) => c.word === "tiger" && c.side === "img");
    assert.ok(tigerImg?.imageUrl?.endsWith("/thumb/tiger.webp"));

    const phraseCards = deck.filter((c) => c.word === "save forest");
    assert.equal(phraseCards.length, 2);
    assert.ok(phraseCards.some((c) => c.side === "en"));
    assert.ok(phraseCards.some((c) => c.side === "fa" && !c.imageUrl));
  });

  it("۲. use-memory-game.ts به ایندکس ناهمگام اطلس متصل است و هنگام Mount بارگذاری می‌کند", () => {
    const src = readSrc("src/components/book/games/memory/use-memory-game.ts");
    assert.ok(src.includes("subscribeWordAtlasIndex"));
    assert.ok(src.includes("getWordAtlasIndexVersion"));
    assert.ok(src.includes("useSyncExternalStore(subscribeWordAtlasIndex, getWordAtlasIndexVersion"));
    assert.ok(src.includes("useEffect(() => { void ensureWordAtlasIndex(); }, [])"));
    assert.equal(src.includes('if (matchMode === "en-img") void ensureWordAtlasIndex()'), false);
    assert.ok(src.includes("[setupPool, atlasVersion]"));
  });

  it("۳. VisualHintCard (دارباز) و VisualClueBadge (شکار صدا) فاقد state دستی، Badge کپسولی و فونت 10px هستند", () => {
    const files = [
      "src/components/book/games/hangman/visual-hint-card.tsx",
      "src/components/book/games/listening/visual-clue-badge.tsx",
    ];

    for (const rel of files) {
      const src = readSrc(rel);
      assert.ok(src.includes("useWordAtlasImage("), `${rel} must use useWordAtlasImage`);
      assert.ok(src.includes("allowKeywordFallback: false"), `${rel} must disable keyword fallback`);
      assert.ok(src.includes("useShowImages("), `${rel} must respect global showImages`);
      assert.ok(src.includes('referrerPolicy="no-referrer"'), `${rel} must keep referrerPolicy`);
      assert.equal(src.includes("failedSlug"), false, `${rel} must not duplicate failedSlug state`);
      assert.equal(src.includes("loadedSlug"), false, `${rel} must not duplicate loadedSlug state`);
      assert.equal(src.includes("useWordAtlasMedia"), false, `${rel} must not call useWordAtlasMedia directly`);
      assert.equal(src.includes("media.thumbUrl"), false, `${rel} must not use raw media.thumbUrl`);
      assert.equal(src.includes("<Badge"), false, `${rel} must not render pill Badge`);
      assert.equal(src.includes("rounded-full"), false, `${rel} must obey DS_CLEAN_ZERO (no rounded-full)`);
      assert.equal(src.includes("text-[10px]"), false, `${rel} must not use sub-11px text-[10px]`);
      assert.equal(/Word Atlas|CC BY 4\.0|designfuchen/i.test(src), false, `${rel} must obey O4`);
    }
  });

  it("۴. VisualHintCard در وضوح ۰٪ راهنمای تعاملی شفاف به دانش‌آموز نمایش می‌دهد", () => {
    const src = readSrc("src/components/book/games/hangman/visual-hint-card.tsx");
    assert.ok(src.includes("clarityPct === 0"));
    assert.ok(src.includes("با هر حرف درست شفاف‌تر می‌شود"));
    assert.ok(src.includes("text-[11.5px]"));
  });

  it("۵. رعایت سقف حجم فایل‌های فاز ۴ طبق نقشه راه", () => {
    const limits: [string, number][] = [
      ["src/components/book/games/memory/engine.ts", 110],
      ["src/components/book/games/memory/use-memory-game.ts", 200],
      ["src/components/book/games/hangman/visual-hint-card.tsx", 85],
      ["src/components/book/games/listening/visual-clue-badge.tsx", 110],
      ["src/lib/__tests__/visual-vocab-v2-phase4.test.ts", 140],
    ];
    for (const [rel, maxLines] of limits) {
      const lines = readSrc(rel).split("\n").length;
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (max ${maxLines})`);
    }
  });
});
