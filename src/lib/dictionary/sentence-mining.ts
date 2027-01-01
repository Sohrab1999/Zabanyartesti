import { normalizeExampleKey } from "./bilingual-corpus";
import { buildEntryMatchPattern } from "./phrase-matcher";

export interface SrsSentenceContext {
  contextEn: string;
  contextFa?: string;
}

export interface ClozeContextParts {
  before: string;
  target: string;
  after: string;
}

const MAX_CONTEXT_LEN = 260;

/** پاک‌سازی امن متادیتای جملهٔ ذخیره‌شده در کارت SRS */
export function sanitizeSrsContext(raw: Record<string, unknown> | undefined | null): SrsSentenceContext | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const en = typeof raw.contextEn === "string" ? raw.contextEn.replace(/\s+/g, " ").trim().slice(0, MAX_CONTEXT_LEN) : "";
  if (!en) return undefined;
  const fa = typeof raw.contextFa === "string" ? raw.contextFa.replace(/\s+/g, " ").trim().slice(0, MAX_CONTEXT_LEN) : "";
  return fa ? { contextEn: en, contextFa: fa } : { contextEn: en };
}

/** تشخیص یکسان بودن جملهٔ ذخیره‌شده در کارت مرور با مثال فعلی */
export function isSameMinedSentence(savedEn: string | undefined, candidateEn: string): boolean {
  if (!savedEn) return false;
  const a = normalizeExampleKey(savedEn);
  const b = normalizeExampleKey(candidateEn);
  return Boolean(a && b && a === b);
}

/** تبدیل جملهٔ بافت به حالت جای‌خالی (Cloze) روی واژهٔ هدف با موتور دقیق مرز واژه و صرف فعل */
export function buildClozeContextParts(contextEn: string, headword: string): ClozeContextParts | null {
  const en = contextEn.trim();
  const word = headword.trim();
  if (!en || !word) return null;

  const pattern = buildEntryMatchPattern(word);
  if (pattern) {
    const match = pattern.regex.exec(en);
    if (match && match.index !== undefined) {
      return {
        before: en.slice(0, match.index),
        target: match[0],
        after: en.slice(match.index + match[0].length),
      };
    }
  }
  return null;
}
