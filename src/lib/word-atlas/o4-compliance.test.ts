import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { WORD_ATLAS_ATTRIBUTION } from "@/data/sources-attribution";

const MAIN_UI_FILES = [
  "src/components/book/atlas/vocab-illustration.tsx",
  "src/components/book/atlas/vocab-lightbox.tsx",
  "src/components/book/vocab/vocab-card-item.tsx",
  "src/components/book/vocab/vocab-table-view.tsx",
  "src/components/book/vocab-card-grid.tsx",
  "src/components/book/dictionary/universal-entry-card.tsx",
  "src/components/book/dictionary/word-relations-panel.tsx",
  "src/components/book/dictionary/word-book-badges.tsx",
  "src/components/book/dictionary-view.tsx",
  "src/components/book/lookup/lookup-popover.tsx",
  "src/components/book/flashcard/flashcard-play.tsx",
];

function stripCommentsAndImports(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "")
    .replace(/^\s*import\s+.*$/gm, "");
}

describe("فاز ۵ — انطباق ۱۰۰٪ با تصمیم قطعی مالک O4 (Attribution Level)", () => {
  it("بخش منابع شامل هر ۵ شرط الزامی تصمیم مالک O4 است", () => {
    assert.equal(WORD_ATLAS_ATTRIBUTION.contributors, "Word Atlas contributors");
    assert.equal(WORD_ATLAS_ATTRIBUTION.licenseName, "CC BY 4.0");
    assert.equal(WORD_ATLAS_ATTRIBUTION.sourceUrl, "https://github.com/designfuchen/word-atlas");
    assert.equal(WORD_ATLAS_ATTRIBUTION.licenseUrl, "https://creativecommons.org/licenses/by/4.0/");
    assert.ok(
      WORD_ATLAS_ATTRIBUTION.modificationDisclosureFa.includes("WebP") &&
        WORD_ATLAS_ATTRIBUTION.modificationDisclosureFa.includes("Resize"),
      "افشای تغییرات (Resize / Format Conversion) باید در بخش منابع درج شده باشد",
    );
  });

  it("شیت منابع در فوتر برنامه متصل و فعال است", () => {
    const footerCode = fs.readFileSync(path.join(process.cwd(), "src/components/book/app-footer.tsx"), "utf8");
    const sheetCode = fs.readFileSync(path.join(process.cwd(), "src/components/book/sources-sheet.tsx"), "utf8");
    assert.ok(footerCode.includes("SourcesSheet") && footerCode.includes("منابع"));
    assert.ok(sheetCode.includes("WORD_ATLAS_ATTRIBUTION"));
  });

  it("هیچ برچسب منبع، نشان Word Atlas یا مجوز CC BY در رابط اصلی برنامه کنار تصاویر نمایش داده نمی‌شود", () => {
    for (const relPath of MAIN_UI_FILES) {
      const raw = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
      const codeOnly = stripCommentsAndImports(raw);
      assert.equal(
        /Word Atlas|CC BY 4\.0|designfuchen/i.test(codeOnly),
        false,
        `نشان منبع نباید در فایل رابط اصلی ${relPath} وجود داشته باشد`,
      );
    }
  });
});
