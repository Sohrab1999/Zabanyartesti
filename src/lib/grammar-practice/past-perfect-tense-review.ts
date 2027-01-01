/**
 * تحلیلگر خالص زمان گذشتهٔ کامل و مرور زمان‌ها برای مبحث [g12-3-1] (`grade-12:g12-3-1` — درس ۳ پایه دوازدهم).
 * پوشش ۸ نشانهٔ رسمی بلوک ۷، تفکیک `before/by the time` از `after/because`،
 * مجهول `had been + P.P.` و سؤالی `Why had + S + been + P.P.?`، و دوگانگی `since / while` در مرور زمان‌ها.
 */

export const PAST_PERFECT_CUES_8 = [
  "when", "before", "after", "because", "since", "by the time", "as soon as", "until",
] as const;

export const BEFORE_BY_THE_TIME_CUES = ["before", "by the time", "until"] as const;
export const AFTER_BECAUSE_CUES = ["after", "because", "as soon as", "since"] as const;

const norm = (text: string): string => text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const wordCount = (text: string): number => norm(text).split(/\s+/).filter(Boolean).length;

const PP_TOKEN = "(?:been|done|gone|written|learnt|learned|sold|called|eaten|finished|left|seen|played|taken|given|told|escaped|bought|made|found|built|cleaned|repaired|sent|met|known|studied|worked|visited|arrived|traveled|travelled|lost|won|spoken|broken|broken|[a-z]{3,}ed)";
const HAD_PP_RE = new RegExp(`\\b(?:had|hadn't|had\\s+not|'d)\\s+(?:not\\s+|just\\s+|already\\s+|never\\s+|carefully\\s+)?${PP_TOKEN}\\b`, "i");
const HAD_BEEN_PP_RE = new RegExp(`\\b(?:had|hadn't|had\\s+not)\\s+been\\s+${PP_TOKEN}\\b`, "i");
const HAD_Q_PASSIVE_RE = new RegExp(`\\b(?:why|when|where|how)?\\s*had(?:n't)?\\s+[a-z][a-z\\s]{1,28}\\s+been\\s+${PP_TOKEN}\\b`, "i");
const SIMPLE_PAST_RE = /\b(?:went|called|arrived|left|traveled|travelled|lost|showed|told|was|were|did|didn't|felt|wanted|wrote|finished|escaped|came|saw|met|started|stopped|played|studied|worked)\b/i;

const REVERSED_BEFORE_RE = new RegExp(`\\b(?:before|by\\s+the\\s+time)\\s+[a-z']+(?:\\s+[a-z']+){0,2}\\s+(?:had|hadn't|had\\s+not)\\s+${PP_TOKEN}\\b`, "i");
const REVERSED_AFTER_RE = new RegExp(`\\bafter\\s+[a-z']+(?:\\s+[a-z']+){0,2}\\s+(?:went|arrived|left|called|finished|ate|saw|told)\\b[^.?!]{0,40}\\b(?:had|hadn't)\\s+${PP_TOKEN}\\b`, "i");
const PRES_PERF_IN_PAST_RE = new RegExp(`(?:\\b(?:were|was|felt|arrived|showed|left|called|told)\\b[^.?!]{0,45}\\b(?:has|have|hasn't|haven't)\\s+(?:not\\s+)?${PP_TOKEN}\\b|\\b(?:has|have|hasn't|haven't)\\s+(?:not\\s+)?${PP_TOKEN}\\b[^.?!]{0,40}\\b(?:before|by\\s+the\\s+time)\\s+[a-z']+\\s+(?:left|arrived|called|traveled|travelled|was|were|came)\\b)`, "i");
const HAD_WITHOUT_PAST_RE = new RegExp(`(?:\\b(?:have|has)\\s+(?:won|called|been|seen|lived|worked|known)\\b[^.?!]{0,45}\\bsince\\s+[a-z']+\\s+had\\s+${PP_TOKEN}\\b|\\bwould\\s+you\\s+like\\b[^.?!]{0,45}\\bhad\\s+just\\s+${PP_TOKEN}\\b|\\bno,?\\s*thanks\\.?\\s+i\\s+had\\s+just\\s+${PP_TOKEN}\\b)`, "i");
const PASSIVE_ERR_RE = new RegExp(`(?:\\b(?:why|when|where|how)\\s+had\\s+been\\s+(?:the\\s+)?[a-z]+\\s+${PP_TOKEN}\\b|\\b(?:tickets?|they|the\\s+car|the\\s+letters?|french|the\\s+house|the\\s+doctor)\\s+had\\s+(?:sold|built|cleaned|repaired|stolen|called|translated)\\b(?!\\s+(?:the|a|an|my|his|her|their|our|some|all|them|it|him|me|us|many|lots)))`, "i");

const BEFORE_AFTER_OK_RE = /\b(?:before|by\s+the\s+time|after|because|until|as\s+soon\s+as|when)\b/i;
const SINCE_PRES_PERF_OK_RE = new RegExp(`\\b(?:have|has|haven't|hasn't)\\s+(?:just\\s+|already\\s+|never\\s+)?${PP_TOKEN}\\b[^.?!]{0,45}\\bsince\\b[^.?!]{0,30}(?:${SIMPLE_PAST_RE.source}|\\bthat\\s+day\\b|\\byesterday\\b|\\blast\\b|\\b20\\d\\d\\b)`, "i");
const WHILE_CONT_OK_RE = /\bwhile\b[^.?!]{2,45}\b(?:was|were)\s+[a-z]+ing\b[^.?!]{1,45}\b(?:was|were)\s+[a-z]+ing\b/i;
const JUST_PRES_PERF_OK_RE = new RegExp(`\\b(?:have|has)\\s+just\\s+${PP_TOKEN}\\b`, "i");

/** ۱) تشخیص جابه‌جایی زمانِ دو سوی `before / by the time` و `after` (`g12-3-1-reversed-before-after`) */
export function detectReversedBeforeAfter(text: string): string | null {
  const t = norm(text);
  const m = t.match(REVERSED_BEFORE_RE) ?? t.match(REVERSED_AFTER_RE);
  return m ? m[0].trim() : null;
}

/** ۲) تشخیص کاربرد حال کامل (`have/has + P.P.`) به‌جای گذشتهٔ کامل در بافت گذشته (`g12-3-1-present-perfect-instead`) */
export function detectPresentPerfectInPastContext(text: string): string | null {
  const t = norm(text);
  if (/\bsince\b/i.test(t) && !/\b(?:before|were\s+upset|was\s+upset|arrived)\b/i.test(t)) return null;
  const m = t.match(PRES_PERF_IN_PAST_RE);
  return m ? m[0].trim() : null;
}

/** ۳) تشخیص کاربرد بی‌مورد `had + P.P.` در بافت حال (`since` پس از حال کامل یا `No, thanks. I had just...`) */
export function detectHadWithoutPastContext(text: string): string | null {
  const m = norm(text).match(HAD_WITHOUT_PAST_RE);
  return m ? m[0].trim() : null;
}

/** ۴) تشخیص خطای مجهول گذشتهٔ کامل (حذف `been` یا جابه‌جایی غلط `Why had been + Subject`) */
export function detectPastPerfectPassiveError(text: string): string | null {
  const m = norm(text).match(PASSIVE_ERR_RE);
  return m ? m[0].trim() : null;
}

export type PastPerfectAxis = "before-after-order" | "passive-question" | "tense-contrast-since-while";

/** اعتبارسنجی آفلاین جملهٔ تولیدی دانش‌آموز در ۳ محور بازیابی `g12-3-1` */
export function detectValidPastPerfectSentence(text: string, axis: PastPerfectAxis): boolean {
  const t = norm(text);
  if (wordCount(t) < 6) return false;
  if (detectReversedBeforeAfter(t) || detectPresentPerfectInPastContext(t) || detectHadWithoutPastContext(t) || detectPastPerfectPassiveError(t)) {
    return false;
  }
  if (axis === "before-after-order") {
    return HAD_PP_RE.test(t) && SIMPLE_PAST_RE.test(t) && BEFORE_AFTER_OK_RE.test(t);
  }
  if (axis === "passive-question") {
    return HAD_BEEN_PP_RE.test(t) || HAD_Q_PASSIVE_RE.test(t);
  }
  return SINCE_PRES_PERF_OK_RE.test(t) || WHILE_CONT_OK_RE.test(t) || JUST_PRES_PERF_OK_RE.test(t);
}
