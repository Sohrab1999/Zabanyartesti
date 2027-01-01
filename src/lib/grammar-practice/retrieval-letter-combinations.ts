/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-0-2]` — حروف ترکیبی (`Letter Combinations`).
 * ۱۰۰٪ قاعده‌محور، بدون حساسیت به بزرگ/کوچک بودن حروف و بدون هیچ وابستگی به React/DOM یا شبکه.
 */

import {
  analyzeCGhContrastRetrieval,
  analyzeDigraphRetrieval,
} from "./letter-combinations";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildIdentifyDigraphsChecks(sentence: string): readonly RetrievalCheckItem[] {
  const info = analyzeDigraphRetrieval(sentence);
  const chShOk = info.hasCh && info.hasSh && !info.hasSwappedTeacherFish;
  const thPhOk = info.hasTh && info.hasPh && !info.hasFForTelephone;
  const allFourOk = info.matchedCount === 4 && !info.hasSwappedTeacherFish && !info.hasFForTelephone;

  return [
    makeCheck(
      "g7-0-2-ret-ch-sh",
      "تشخیص دقیق ch (در teacher) و sh (در fish) بدون جابه‌جایی",
      chShOk,
      chShOk
        ? "هر دو ترکیب ch (صدای چ در teacher) و sh (صدای ش در fish) به‌درستی شناسایی شده‌اند."
        : info.hasSwappedTeacherFish
          ? "ترکیب ch و sh جابه‌جا شده‌اند: در teacher ترکیب ch (چ) و در fish ترکیب sh (ش) وجود دارد."
          : "ترکیب ch (برای teacher) و sh (برای fish) را به‌صورت کامل در پاسخ بنویس.",
    ),
    makeCheck(
      "g7-0-2-ret-th-ph",
      "تشخیص دقیق th (در mouth) و ph (در telephone — نه f)",
      thPhOk,
      thPhOk
        ? "هر دو ترکیب th (در mouth) و ph (صدای ف در telephone) به‌درستی مشخص شده‌اند."
        : info.hasFForTelephone
          ? "در واژهٔ telephone صدای «ف» با دو حرف ph نوشته می‌شود، نه با حرف f یا p جداگانه."
          : !info.hasTh && !info.hasPh
            ? "ترکیب th (در mouth) و ph (در telephone) در پاسخ دیده نشدند."
            : !info.hasTh
              ? "ترکیب th برای واژهٔ mouth را نیز به پاسخ اضافه کن."
              : "ترکیب ph برای واژهٔ telephone را نیز به پاسخ اضافه کن.",
    ),
    makeCheck(
      "g7-0-2-ret-all-four",
      "پوشش کامل هر ۴ ترکیب خواسته‌شده (ch, sh, th, ph)",
      allFourOk,
      allFourOk
        ? "هر چهار ترکیب آوایی (ch، sh، th، ph) به‌صورت کامل و منظم ثبت شده‌اند."
        : "پاسخ کامل باید هر چهار ترکیب را یک‌جا مشخص کند؛ نمونه: teacher: ch, fish: sh, mouth: th, telephone: ph",
    ),
  ];
}

function buildCGhContrastChecks(sentence: string): readonly RetrievalCheckItem[] {
  const info = analyzeCGhContrastRetrieval(sentence);
  const contrastOk = info.hasCContrast || info.hasGhContrast;
  const comboOrExplainOk = info.hasExtraSourceCombo || info.hasSoundExplanation;
  const structureOk = info.wordCount >= 3;

  return [
    makeCheck(
      "g7-0-2-ret-contrast-pair",
      "تقابل دو صدای حرف c (cup/cab ↔ ceremony) یا دو جایگاه gh (ghost ↔ tough)",
      contrastOk,
      contrastOk
        ? info.hasCContrast && info.hasGhContrast
          ? "هر دو تقابل کلیدی منبع (دو صدای c و دو جایگاه gh) در پاسخ آمده است."
          : info.hasCContrast
            ? "تقابل دو صدای حرف c (cup/cab با صدای ک در برابر ceremony با صدای س) به‌درستی آورده شده است."
            : "تقابل دو رفتار ترکیب gh (ghost در برابر tough با صدای ف) به‌درستی آورده شده است."
        : "دست‌کم یک جفت تقابل از منبع بیاور: «cup / ceremony» برای دو صدای حرف c یا «ghost / tough» برای دو جایگاه gh.",
    ),
    makeCheck(
      "g7-0-2-ret-combo-or-sound",
      "ذکر یک ترکیب آوایی دیگر منبع یا توضیح کوتاه تفکیک صدا",
      comboOrExplainOk,
      comboOrExplainOk
        ? "توضیح تفکیک صدا یا اشاره به ترکیب‌های آوایی جدول منبع در پاسخ رعایت شده است."
        : "در کنار جفت تقابل، به صدای هر واژه (مثلاً ک/س یا ف) یا یک واژهٔ ترکیبی دیگر منبع (مثل photo، station یا shine) اشاره کن.",
    ),
    makeCheck(
      "g7-0-2-ret-complete",
      "کامل بودن ساختار پاسخ (حداقل ۳ واژه، بدون پاسخ تک‌حرفی مبهم)",
      structureOk,
      structureOk
        ? "ساختار پاسخ روشن و کامل است."
        : "یک عبارت کوتاه حداقل ۳کلمه‌ای بنویس؛ نمونه: cup has k, ceremony has s, tough has f.",
    ),
  ];
}

/** بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث g7-0-2 */
export function checkLetterCombinationsRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  if (!cleaned) {
    return {
      fieldId: field.id,
      sentence,
      isReady: false,
      checks: [
        makeCheck(
          `${field.id}-empty`,
          "نوشتن پاسخ بازیابی",
          false,
          "ابتدا پاسخ خود را بر پایهٔ راهنمای همین بخش بنویسید تا بررسی ساختاری آفلاین انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-0-2-identify-digraphs"
      ? buildIdentifyDigraphsChecks(cleaned)
      : buildCGhContrastChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
