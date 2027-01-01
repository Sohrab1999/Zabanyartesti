"use client";

import type { GrammarBlock } from "@/data/types";
import { GrammarExamplesCard } from "./blocks/grammar-examples-card";
import { GrammarFormulaBlueprint } from "./blocks/grammar-formula-blueprint";
import { GrammarNoteCallout } from "./blocks/grammar-note-callout";
import { GrammarTextBlock } from "./blocks/grammar-rich-text";
import { GrammarSmartTable } from "./blocks/grammar-smart-table";
import { GrammarCategoryGlossary } from "./grammar-category-glossary";
import { parseCategoryGlossaryTable } from "./grammar-category-table-parser";

/**
 * مسیریاب اتمیک بلوک‌های درسنامهٔ گرامر:
 * هر نوع بلوک را به کامپوننت تخصصیِ کدگذاری دوگانه و تایپوگرافی استاندارد دوزبانه می‌سپارد.
 */
export function GrammarBlockRenderer({
  block,
  hideTranslations = false,
}: {
  block: GrammarBlock;
  hideTranslations?: boolean;
}) {
  if (block.kind === "text" && block.text) {
    return <GrammarTextBlock title={block.title} text={block.text} />;
  }

  if (block.kind === "formula" && block.text) {
    return <GrammarFormulaBlueprint title={block.title} text={block.text} />;
  }

  if (block.kind === "note" && block.text) {
    return <GrammarNoteCallout title={block.title} text={block.text} />;
  }

  if (block.kind === "table" && block.headers && block.rows) {
    const glossaryCategories = parseCategoryGlossaryTable(block.headers, block.rows);
    if (glossaryCategories) {
      return (
        <GrammarCategoryGlossary
          title={block.title}
          categories={glossaryCategories}
          hideTranslations={hideTranslations}
        />
      );
    }
    return (
      <GrammarSmartTable
        title={block.title}
        headers={block.headers}
        rows={block.rows}
        hideTranslations={hideTranslations}
      />
    );
  }

  if (block.kind === "examples" && block.items && block.items.length > 0) {
    return (
      <GrammarExamplesCard
        title={block.title}
        items={block.items}
        hideTranslations={hideTranslations}
      />
    );
  }

  return null;
}
