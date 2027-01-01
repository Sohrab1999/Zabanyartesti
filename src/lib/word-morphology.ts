/**
 * ماژول واحد نرمال‌سازی و ریشه‌یابی واژگان انگلیسی (فاز ۱-۱ موتور بین‌کتابی و بافت‌محور).
 * حذف تکرار سه‌گانه در لودرهای واژگان، جملات واقعی و کارت نتایج + پوشش حالت‌های مرزی صرفی.
 */

const DOUBLE_CONSONANT_RE = /([bcdfghjklmnpqrstvwxz])\1$/;
const CVC_DOUBLING_RE = /[bcdfghjklmnpqrstvwxz][aeiou][bdgmnprt]$/;
const CONSONANT_Y_RE = /[^aeiou]y$/;
const ES_ENDING_RE = /(?:s|sh|ch|x|z|o)$/;

export function normalizeWord(raw: string): string {
  return raw
    .replace(/[’‘]/g, "'")
    .replace(/[^A-Za-z' \-]/g, "")
    .trim()
    .toLowerCase();
}

export function sameNormalizedWord(printForm: string, norm: string): boolean {
  return normalizeWord(printForm) === normalizeWord(norm);
}

/**
 * تفکیک فرم‌های چندگانه در جدول افعال بی‌قاعده (مانند "was / were" یا "got / gotten").
 */
export function splitVerbForms(raw: string | undefined | null): string[] {
  if (!raw) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const part of raw.split(/[/,;]+/)) {
    const clean = normalizeWord(part);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function addCandidate(list: string[], seen: Set<string>, value: string) {
  if (value.length >= 2 && !seen.has(value)) {
    seen.add(value);
    list.push(value);
  }
}

function undoubleTail(stem: string): string | null {
  if (stem.length >= 3 && DOUBLE_CONSONANT_RE.test(stem)) {
    return stem.slice(0, -1);
  }
  return null;
}

/**
 * تولید ریشه‌های محتمل از فرم تصریفی (معکوس‌سازی پسوندهای اسم، فعل، صفت و قید).
 */
export function inflectionCandidates(rawNorm: string): string[] {
  const norm = normalizeWord(rawNorm);
  if (!norm) return [];
  const list: string[] = [norm];
  const seen = new Set<string>([norm]);

  if (norm.endsWith("'s")) addCandidate(list, seen, norm.slice(0, -2));

  if (norm.endsWith("ies") && norm.length > 3) addCandidate(list, seen, norm.slice(0, -3) + "y");
  if (norm.endsWith("es") && norm.length > 3) addCandidate(list, seen, norm.slice(0, -2));
  if (norm.endsWith("s") && !norm.endsWith("ss") && norm.length > 2) {
    addCandidate(list, seen, norm.slice(0, -1));
  }

  if (norm.endsWith("ied") && norm.length > 3) addCandidate(list, seen, norm.slice(0, -3) + "y");
  if (norm.endsWith("ed") && norm.length > 3) {
    const stem = norm.slice(0, -2);
    addCandidate(list, seen, stem);
    addCandidate(list, seen, norm.slice(0, -1));
    const single = undoubleTail(stem);
    if (single) addCandidate(list, seen, single);
  }

  if (norm.endsWith("ing") && norm.length > 4) {
    const stem = norm.slice(0, -3);
    addCandidate(list, seen, stem);
    addCandidate(list, seen, stem + "e");
    const single = undoubleTail(stem);
    if (single) addCandidate(list, seen, single);
  }

  if (norm.endsWith("iest") && norm.length > 4) addCandidate(list, seen, norm.slice(0, -4) + "y");
  if (norm.endsWith("est") && norm.length > 4) {
    const stem = norm.slice(0, -3);
    addCandidate(list, seen, stem);
    addCandidate(list, seen, norm.slice(0, -2));
    const single = undoubleTail(stem);
    if (single) addCandidate(list, seen, single);
  }

  if (norm.endsWith("ier") && norm.length > 3) addCandidate(list, seen, norm.slice(0, -3) + "y");
  if (norm.endsWith("er") && norm.length > 3) {
    const stem = norm.slice(0, -2);
    addCandidate(list, seen, stem);
    addCandidate(list, seen, norm.slice(0, -1));
    const single = undoubleTail(stem);
    if (single) addCandidate(list, seen, single);
  }

  if (norm.endsWith("ily") && norm.length > 4) addCandidate(list, seen, norm.slice(0, -3) + "y");
  if (norm.endsWith("ly") && norm.length > 4) {
    addCandidate(list, seen, norm.slice(0, -2));
  }

  return list;
}

/**
 * تولید فرم‌های تصریفی روبه‌جلو از ریشه (از جمله افعال مختوم به s مانند discuss و حروف مضاعف).
 */
export function forwardForms(rawBase: string): string[] {
  const base = normalizeWord(rawBase);
  if (!base) return [];
  const forms = new Set<string>([base]);

  forms.add(base + "'s");
  if (ES_ENDING_RE.test(base)) {
    forms.add(base + "es");
  } else if (CONSONANT_Y_RE.test(base)) {
    forms.add(base.slice(0, -1) + "ies");
  } else {
    forms.add(base + "s");
  }

  if (CONSONANT_Y_RE.test(base)) {
    const stem = base.slice(0, -1);
    forms.add(stem + "ied");
    forms.add(stem + "ier");
    forms.add(stem + "iest");
    forms.add(stem + "ily");
  } else if (base.endsWith("e") && base.length > 2) {
    forms.add(base + "d");
    forms.add(base + "r");
    forms.add(base + "st");
    forms.add(base.slice(0, -1) + "ing");
  } else {
    forms.add(base + "ed");
    forms.add(base + "er");
    forms.add(base + "est");
  }

  forms.add(base + "ing");
  forms.add(base + "ly");

  if (base.length >= 3 && base.length <= 6 && CVC_DOUBLING_RE.test(base)) {
    const doubled = base + base[base.length - 1];
    forms.add(doubled + "ed");
    forms.add(doubled + "ing");
    forms.add(doubled + "er");
    forms.add(doubled + "est");
  }

  return [...forms];
}
