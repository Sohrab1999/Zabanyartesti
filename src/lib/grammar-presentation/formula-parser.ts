export type FormulaSlotRole =
  | "condition"
  | "subject"
  | "auxiliary"
  | "verb"
  | "object"
  | "adverb"
  | "neutral";

export interface FormulaToken {
  kind: "slot" | "operator" | "arrow";
  text: string;
  role?: FormulaSlotRole;
  dir: "ltr" | "rtl";
}

export interface FormulaClause {
  dir: "ltr" | "rtl";
  tokens: FormulaToken[];
}

export interface ParsedFormula {
  direction: "ltr" | "rtl";
  clauses: FormulaClause[];
  trailingNoteFa?: string;
}

const PERSIAN_CHAR_RE = /[\u0600-\u06FF]/g;
const LATIN_CHAR_RE = /[A-Za-z]/g;
const SPLIT_RE = /(\s*\+\s*|\s*→\s*|\s*←\s*|\s*=>\s*|\s*,\s*)/;

function detectDirection(text: string): "ltr" | "rtl" {
  const faCount = (text.match(PERSIAN_CHAR_RE) ?? []).length;
  const enCount = (text.match(LATIN_CHAR_RE) ?? []).length;
  return enCount > faCount ? "ltr" : "rtl";
}

/** تعیین نقش دستوری ثابت برای کدگذاری دوگانه (رنگ‌بندی سازگار در تمام درسنامه‌ها) */
export function classifyFormulaSlotRole(raw: string): FormulaSlotRole {
  const lower = raw.toLowerCase().trim();
  if (/^(if|when|while|unless|because|although|so that|in order to|to)\b/.test(lower) || /شرط/.test(raw)) {
    return "condition";
  }
  if (/^(subject|subj|s|it)\b/.test(lower) || /^فاعل/.test(raw)) {
    return "subject";
  }
  if (
    /\b(will|won't|would|am|is|are|was|were|have|has|had|do|does|did|can|may|must|should|going to|be)\b/.test(lower) ||
    /(آینده|کمکی|ناقص|معرف)/.test(raw)
  ) {
    return "auxiliary";
  }
  if (/\b(v1|v2|v3|verb|pp|p\.p|ing|v-ing|infinitive|gerund)\b/.test(lower) || /(فعل|مصدر|حال ساده|گذشته|استمراری|کامل)/.test(raw)) {
    return "verb";
  }
  if (/\b(object|obj|noun|adj|adjective)\b/.test(lower) || /(مفعول|اسم|صفت|جنس|ملت|رنگ|سن|اندازه|کیفیت)/.test(raw)) {
    return "object";
  }
  if (/\b(adv|adverb|time|place)\b/.test(lower) || /قید/.test(raw)) {
    return "adverb";
  }
  return "neutral";
}

function tokenizeClause(rawClause: string): FormulaClause {
  const parts = rawClause.split(SPLIT_RE).map((p) => p.trim()).filter(Boolean);
  const tokens: FormulaToken[] = parts.map((part) => {
    if (part === "+" || part === ",") {
      return { kind: "operator", text: part, dir: "ltr" };
    }
    if (part === "→" || part === "←" || part === "=>") {
      return { kind: "arrow", text: part, dir: "ltr" };
    }
    return {
      kind: "slot",
      text: part,
      role: classifyFormulaSlotRole(part),
      dir: detectDirection(part),
    };
  });
  return {
    dir: detectDirection(rawClause),
    tokens,
  };
}

/**
 * تجزیهٔ رشتهٔ `formula` به شاخه‌های مجزا و جایگاه‌های نقش دستوری (Syntax Blueprint)
 * با تشخیص خودکار توضیح فارسیِ بعد از `|` (مانند رمز «جمرساک» در `v1-l1-g2`).
 */
export function parseGrammarFormula(rawFormula: string): ParsedFormula {
  const trimmed = rawFormula.trim();
  if (!trimmed) return { direction: "ltr", clauses: [] };

  const segments = trimmed.split("|").map((s) => s.trim()).filter(Boolean);
  let trailingNoteFa: string | undefined;
  const formulaSegments: string[] = [];

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i]!;
    const isLastLongProse =
      i === segments.length - 1 &&
      segments.length > 1 &&
      !seg.includes("+") &&
      !seg.includes("→") &&
      !seg.includes("←") &&
      detectDirection(seg) === "rtl";
    if (isLastLongProse) {
      trailingNoteFa = seg;
    } else {
      formulaSegments.push(seg);
    }
  }

  const clauses = formulaSegments.map(tokenizeClause);
  const primaryText = formulaSegments.join(" ");
  return {
    direction: detectDirection(primaryText),
    clauses,
    trailingNoteFa,
  };
}
