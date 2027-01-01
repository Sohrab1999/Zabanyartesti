/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-5-1]` (اشیای دوقسمتی همیشه جمع).
 * منطبق با قرارداد `RetrievalCheckItem` و بدون وابستگی به React/DOM یا بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzePairItemDescription,
  detectABeforePairItemError,
  detectDroppedSOnPairItemError,
  detectSingularVerbOrDetWithPairItemError,
} from "./always-plural-pair-items";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function buildPairItemChecks(
  trimmed: string,
  targetItem: "gloves" | "sandals",
): RetrievalCheckItem[] {
  const a = analyzePairItemDescription(trimmed, targetItem);
  const badArticle = detectABeforePairItemError(trimmed);
  const droppedS = detectDroppedSOnPairItemError(trimmed);
  const singularErr = detectSingularVerbOrDetWithPairItemError(trimmed);
  const isGloves = targetItem === "gloves";
  const itemFa = isGloves ? "دستکش‌ها (gloves)" : "صندل‌ها (sandals)";
  const sampleEn = isGloves ? "My gloves are brown." : "Those blue sandals are nice.";
  const prefix = isGloves ? "g7-5-1-gloves" : "g7-5-1-sandals";

  return [
    mkCheck(
      `${prefix}-plural-form`,
      `حضور شکل جمع دقیق ${targetItem} (بدون حذف s و بدون a/an)`,
      a.hasExactPluralTarget,
      `واژهٔ ${itemFa} با شکل همیشه جمع و بدون حرف تعریف a/an به‌درستی به کار رفته است.`,
      badArticle
        ? `پیش از ${targetItem} هرگز a یا an نیاورید (به‌جای a ${targetItem} بنویسید ${sampleEn}).`
        : droppedS
          ? `پسوند s پایانی در ${targetItem} نباید حذف شود یا به شکل غلط ses نوشته شود (مانند ${sampleEn}).`
          : `در جملهٔ توصیفی خود از شکل جمع دقیق ${targetItem} استفاده کنید (مانند ${sampleEn}).`,
    ),
    mkCheck(
      `${prefix}-color`,
      "به‌کارگیری یک صفت رنگ معتبر در توصیف",
      a.hasValidColor,
      "صفت رنگ انگلیسی به‌درستی برای توصیف پوشاک به کار رفته است.",
      `یک رنگ انگلیسی معتبر مانند black, brown, blue, white, red یا green به جمله اضافه کنید (مانند ${sampleEn}).`,
    ),
    mkCheck(
      `${prefix}-are-agreement`,
      "کاربرد فعل جمع are و نبود خطای مفرد (is / this / that)",
      a.hasPluralAreAgreement,
      "تطابق فعل جمع are (و در صورت وجود، صفت اشارهٔ جمع) با پوشاک دوقسمتی کاملاً درست است.",
      singularErr
        ? `پوشاک دوقسمتی همیشه جمع‌اند؛ به‌جای is، this یا that از are و these/those استفاده کنید (مانند ${sampleEn}).`
        : `برای توصیف ${targetItem} از فعل جمع are استفاده کنید (مانند ${sampleEn}).`,
    ),
  ];
}

export function checkAlwaysPluralPairItemsRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const targetItem: "gloves" | "sandals" =
    field.targetTense === "g7-5-1-pair-item-sandals-description" ? "sandals" : "gloves";
  const checks = buildPairItemChecks(trimmed, targetItem);
  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
