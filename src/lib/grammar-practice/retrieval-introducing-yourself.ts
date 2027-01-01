/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-1-1]` — معرفی خود (پایه هفتم، درس ۱).
 * ۱۰۰٪ قاعده‌محور، با پذیرش هم‌زمان What is / What's و I am / I'm و بدون بک‌تیک خام در متن فارسی.
 */

import {
  analyzeClassmateIntroCard,
  analyzeNameDialogue,
} from "./introducing-yourself";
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

function buildClassmateCardChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeClassmateIntroCard(sentence);
  const firstOk = r.hasFirstName && !r.hasSwapHint;
  const lastOk = r.hasLastName && r.distinctNames && !r.hasSwapHint;

  return [
    makeCheck(
      "g7-1-1-ret-first",
      "تفکیک دقیق نام کوچک (First name)",
      firstOk,
      r.hasSwapHint
        ? "نام کوچک و نام خانوادگی جابه‌جا شده‌اند: نام کوچک (مثل Hassan یا Reza) در بخش First name می‌آید."
        : firstOk
          ? "نام کوچک (First name) به‌روشنی مشخص شده است."
          : "نام کوچک همکلاسی را با الگوی First name: Reza یا My first name is Reza بنویسید.",
    ),
    makeCheck(
      "g7-1-1-ret-last",
      "تفکیک دقیق نام خانوادگی (Last name / Family name / Surname)",
      lastOk,
      r.hasSwapHint
        ? "نام خانوادگی (مثل Lotfi یا Karimi) باید در بخش Last name / Family name / Surname قرار گیرد."
        : lastOk
          ? "نام خانوادگی با یکی از معادل‌های معتبر و متمایز از نام کوچک ثبت شده است."
          : "نام خانوادگی متفاوتی را با Last name / Family name / Surname وارد کنید؛ مانند: Last name: Karimi.",
    ),
    makeCheck(
      "g7-1-1-ret-card-struct",
      "سلامت ساختار معرفی (وجود فعل is/am و تبدیل درست My به‌جای Your)",
      r.hasValidIntroStructure,
      r.hasYourNoShift
        ? "در معرفی خود به‌جای Your از صفت ملکی اول‌شخص My (یا His/Her برای همکلاسی) استفاده کنید."
        : r.hasMissingVerb
          ? "فعل is را میان name و نام شخص فراموش نکنید؛ مانند: My first name is Reza."
          : r.hasValidIntroStructure
            ? "ساختار کارت معرفی همکلاسی از نظر فعل و تفکیک نام و فامیل کاملاً سالم است."
            : "الگوی معرفی را کامل بنویسید؛ نمونه: My first name is Reza and my last name is Karimi.",
    ),
  ];
}

function buildNameDialogueChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeNameDialogue(sentence);
  const fullOk = r.wordCount >= 6 && !r.hasMissingVerb && !r.hasYourNoShift && !r.hasSwapHint;

  return [
    makeCheck(
      "g7-1-1-ret-q",
      "پرسش درست با What is یا What's (بدون حذف فعل is)",
      r.hasValidQuestion,
      r.hasMissingVerb
        ? "بین What و your فعل is (یا شکل مخفف درست What's با آپاستروف قبل از s) را بیاورید."
        : r.hasValidQuestion
          ? "سؤال پرسیدن نام/فامیل با ساختار درست What is / What's نوشته شده است."
          : "ابتدا پرسش را با What is / What's your (first/last/family) name? بنویسید.",
    ),
    makeCheck(
      "g7-1-1-ret-a",
      "پاسخ معرفی خود با تبدیل your به My یا الگوی I am / I'm / It's",
      r.hasValidAnswer,
      r.hasYourNoShift
        ? "در پاسخ به سؤال your name باید your را به My تبدیل کنید؛ مثلاً: My last name is Ahmadi."
        : r.hasSwapHint
          ? "تناسب نام کوچک و نام خانوادگی را در پاسخ بررسی کنید."
          : r.hasValidAnswer
            ? "پاسخ مکالمه با تبدیل درست ضمیر/صفت ملکی نوشته شده است."
            : "در ادامه پاسخ را با My ... is ... یا I am / I'm ... یا It's ... بنویسید.",
    ),
    makeCheck(
      "g7-1-1-ret-dial-full",
      "کامل بودن هر دو سوی مکالمه (حداقل ۶ واژه)",
      fullOk,
      fullOk
        ? "هر دو بخش پرسش و پاسخ مکالمه روشن و کامل هستند."
        : "هر دو جمله (پرسش و پاسخ معرفی خود) را به‌صورت کامل در کادر بنویسید.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-1-1]` (معرفی خود) */
export function checkIntroducingYourselfRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  if (!cleaned) {
    return {
      fieldId: field.id,
      sentence: cleaned,
      isReady: false,
      checks: [
        makeCheck(
          `${field.id}-empty`,
          "نوشتن پاسخ بازیابی",
          false,
          "ابتدا پاسخ کوتاه انگلیسی خود را وارد کنید تا ساختار نام کوچک، نام خانوادگی و مکالمه بررسی شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-1-1-name-dialogue"
      ? buildNameDialogueChecks(cleaned)
      : buildClassmateCardChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
