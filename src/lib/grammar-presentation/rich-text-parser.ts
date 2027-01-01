import type { GrammarExample } from "@/data/types";

export type RichTextSegment =
  | { kind: "fa"; text: string }
  | { kind: "en"; text: string }
  | { kind: "quote"; text: string };

export type NoteSeverity = "trap" | "tip";

export interface ParsedNoteCallout {
  severity: NoteSeverity;
  bodyFa: string;
  contrast?: {
    rightEn?: string;
    wrongEn: string;
  };
}

export interface ParsedContrastiveExample {
  isContrastive: boolean;
  wrongEn?: string;
  rightEn: string;
  translationFa: string;
  noteFa?: string;
}

const RICH_TOKEN_RE =
  /(«[^»]{1,90}»)|([A-Za-z][A-Za-z0-9'’/.,:;!?-]*(?:\s+[A-Za-z0-9'’/,.:;!?-]+){0,14})/g;

const TRAP_KEYWORDS_RE =
  /(هرگز|غلط|ممنوع|تله|دام|اشتباه|یکسان نیست|به کار برده نمی‌شود|به‌کار برده نمی‌شود|تنها نمی‌آید|\bNOT\s*:|\bNot\s*:|✗)/i;

const NOT_SPLIT_RE = /\s*[—–\-]?\s*\b(?:NOT|Not)\s*:\s*(.+)$/;
const INLINE_EN_SENTENCE_RE = /([A-Z][A-Za-z0-9'’,\s-]{6,}[.!?])\s*(?:\([^)]*\))?$/;

/**
 * تجزیهٔ متن ترکیبی فارسی/انگلیسی به قطعات اتمیک برای ایزوله‌سازی خودکار `<bdi dir="ltr">`
 * و نشانه‌گذاری اصطلاحات داخل گیومهٔ فارسی `«...»`.
 */
export function parseBilingualRichText(raw: string): RichTextSegment[] {
  const text = raw ?? "";
  if (!text) return [];
  const segments: RichTextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(RICH_TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      segments.push({ kind: "fa", text: text.slice(cursor, start) });
    }
    const quotePart = match[1];
    const enPart = match[2];
    if (quotePart) {
      segments.push({ kind: "quote", text: quotePart });
    } else if (enPart) {
      const trimmedEnd = enPart.replace(/\s+$/, "");
      const trailingSpaces = enPart.slice(trimmedEnd.length);
      segments.push({ kind: "en", text: trimmedEnd });
      if (trailingSpaces) segments.push({ kind: "fa", text: trailingSpaces });
    }
    cursor = start + match[0].length;
  }

  if (cursor < text.length) {
    segments.push({ kind: "fa", text: text.slice(cursor) });
  }
  return segments;
}

/**
 * تفکیک خودکار «تلهٔ امتحانی/ممنوعیت» (`trap`) از «نکتهٔ کلیدی» (`tip`)
 * همراه با استخراج تقابل `Not: ...` در صورت وجود.
 */
export function parseNoteCallout(title: string | undefined, text: string): ParsedNoteCallout {
  const combined = `${title ?? ""} ${text}`;
  const severity: NoteSeverity = TRAP_KEYWORDS_RE.test(combined) ? "trap" : "tip";

  const notMatch = text.match(NOT_SPLIT_RE);
  if (!notMatch?.[1]) {
    return { severity, bodyFa: text.trim() };
  }

  const wrongEn = notMatch[1].trim();
  const beforeNot = text.slice(0, notMatch.index).trim();
  const rightMatch = beforeNot.match(INLINE_EN_SENTENCE_RE);
  const rightEn = rightMatch?.[1]?.trim();

  return {
    severity,
    bodyFa: beforeNot,
    contrast: { rightEn, wrongEn },
  };
}

/**
 * تشخیص خودکار مثال‌های تقابلی `غلط → درست` (مانند `I have pen. → I have a pen.`
 * یا الگوهای دارای علامت `✗` و `شکل درست:`) برای رندر دوگانهٔ `✗ غلط / ✓ درست`.
 */
export function parseGrammarExample(item: GrammarExample): ParsedContrastiveExample {
  const en = item.en.trim();
  const fa = item.fa.trim();

  if (en.includes("→") && (fa.includes("غلط") || en.includes("✗"))) {
    const [leftRaw, rightRaw] = en.split("→").map((s) => s.trim());
    if (leftRaw && rightRaw) {
      const cleanedFa = fa.replace(/^\(?غلط\)?\s*→\s*/, "").trim();
      return {
        isContrastive: true,
        wrongEn: leftRaw.replace(/✗/g, "").trim(),
        rightEn: rightRaw.replace(/✓/g, "").trim(),
        translationFa: cleanedFa || fa,
      };
    }
  }

  if (en.includes("✗") && fa.includes("شکل درست")) {
    const rightMatch = fa.match(/شکل درست\s*:\s*([^(]+)/);
    const noteMatch = fa.match(/\(([^)]+)\)\s*$/);
    if (rightMatch?.[1]?.trim()) {
      return {
        isContrastive: true,
        wrongEn: en.replace(/✗/g, "").replace(/\s*\/\s*$/, "").trim(),
        rightEn: rightMatch[1].trim(),
        translationFa: noteMatch?.[1]?.trim() ?? "",
        noteFa: noteMatch?.[1]?.trim(),
      };
    }
  }

  return {
    isContrastive: false,
    rightEn: en,
    translationFa: fa,
  };
}
