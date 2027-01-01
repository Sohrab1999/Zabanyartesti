import { faNum } from "@/lib/utils";
import type { VocabEntry } from "@/data/types";
import { CARDS_PER_PAGE, type PrintLayoutMode } from "./print-brochure-helpers";

export { CARDS_PER_PAGE };
export const MAX_CARDS = 64; // ۸ برگ روی × ۲ پشت
const ROWS = CARDS_PER_PAGE / 2;

/** برچسب درس — همان منطق برچسب فلش‌کارت درون‌برنامه‌ای */
export function lessonChip(e: VocabEntry): string {
  if (e.lesson === 0) return e.grade ? `پایه ${faNum(e.grade)}` : "مرور";
  return `درس ${faNum(e.lesson)}`;
}

/**
 * برگه‌های چاپ:
 * - حالت duplex: زوج = روی، فرد = پشتِ همان برگه (آینهٔ افقی ردیف‌ها)
 * - حالت single: هر برگه شامل حداکثر ۸ کارت کامل (واژه + معنی روی یک صفحه A4)
 */
export function buildSheets(
  entries: VocabEntry[],
  mode: PrintLayoutMode = "duplex",
): (VocabEntry | undefined)[][] {
  const sheets: (VocabEntry | undefined)[][] = [];
  for (let i = 0; i < entries.length; i += CARDS_PER_PAGE) {
    const chunk = entries.slice(i, i + CARDS_PER_PAGE);
    sheets.push(chunk);
    if (mode === "duplex") {
      const back: (VocabEntry | undefined)[] = [];
      for (let r = 0; r < ROWS; r++) {
        const a = chunk[r * 2];
        const b = chunk[r * 2 + 1];
        back.push(b, a); // همان ردیف، ستون‌ها معکوس
      }
      sheets.push(back);
    }
  }
  return sheets;
}

export const FLASHCARD_PRINT_CSS = `
  .print-sheet { display: none; }
  @page { size: A4 portrait; margin: 0; }
  @media print {
    html, body {
      height: auto !important; min-height: 0 !important; margin: 0 !important;
      padding: 0 !important; background: #fff !important; overflow: visible !important;
    }
    body > :not(.print-sheet) { display: none !important; }
    .print-sheet, .print-sheet * { visibility: visible !important; }
    .print-sheet {
      display: block !important; position: static !important;
      width: 210mm !important; margin: 0 !important; background: #fff !important;
    }
    .print-page {
      width: 210mm; height: 297mm; box-sizing: border-box; padding: 5.5mm 7mm 7mm;
      background: #fff; overflow: hidden; display: flex; flex-direction: column; gap: 2mm;
      page-break-after: always; break-after: page;
    }
    .print-page:last-child { page-break-after: auto; break-after: auto; }
    .print-page-head {
      display: flex; align-items: center; justify-content: space-between; gap: 4mm;
      height: 4mm; font-size: 7.5pt; font-weight: 700; color: #6b7280;
      border-bottom: 0.25mm solid #e5e7eb; padding-bottom: 1mm; flex-shrink: 0;
    }
    .print-grid {
      width: 100%; flex: 1; min-height: 0; display: grid;
      grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); gap: 2.5mm;
    }
    .print-card {
      box-sizing: border-box; border: 0.4mm dashed #d6d9de; border-radius: 2mm;
      background: #fff; display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 2mm; padding: 3mm 4mm; overflow: hidden;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .print-card .chip {
      font-size: 8.5pt; font-weight: 700; color: #047857; background: #d1fae5;
      border-radius: 1.5mm; padding: 0.6mm 3mm;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .print-card .word {
      direction: ltr; font-family: ui-sans-serif, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      font-size: 19pt; font-weight: 800; color: #111827; text-align: center;
      line-height: 1.2; max-width: 100%; overflow-wrap: break-word; margin: 0;
    }
    .print-card .phonetic {
      direction: ltr; font-family: ui-sans-serif, "Segoe UI", Arial, sans-serif;
      font-size: 9.5pt; font-weight: 600; color: #0f766e; text-align: center; margin: 0;
    }
    .print-card .divider { width: 42%; border-top: 0.35mm dashed #e5e7eb; }
    .print-card .back-word {
      direction: ltr; font-family: ui-sans-serif, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      font-size: 10pt; font-weight: 700; color: #059669; text-align: center;
      max-width: 100%; overflow-wrap: break-word; margin: 0;
    }
    .print-card .meaning {
      font-size: 13.5pt; font-weight: 800; color: #1f2937; text-align: center;
      line-height: 1.5; max-width: 100%; margin: 0;
    }
    .print-card .example {
      direction: ltr; font-family: ui-sans-serif, "Segoe UI", Arial, sans-serif;
      font-size: 8.5pt; font-style: italic; color: #4b5563; text-align: center;
      line-height: 1.35; max-width: 100%; margin: 0;
    }
    .print-card .example-fa {
      direction: rtl; font-size: 7.8pt; font-weight: 500; color: #374151;
      text-align: center; line-height: 1.45; max-width: 100%; margin: 0;
    }
  }
`;
