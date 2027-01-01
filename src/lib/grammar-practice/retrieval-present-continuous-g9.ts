/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-2-1] (زمان حال استمراری — پایه نهم).
 * بخش ۱: جملهٔ مثبت با دو قاعدهٔ املایی -ing (حذف e مثل writing/typing/driving/coming و تکرار صامت CVC مثل swimming/sitting/running/hitting).
 * بخش ۲: ساخت یک جملهٔ منفی (بدون شکل نادرست amn't) و یک جملهٔ سؤالی با وارونگی am/is/are.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG921QuestionNegative,
  analyzeG921SpellingSentences,
  detectDoublingWxyOrEatingError,
  detectKeepingFinalEBeforeIngError,
  detectMissingBeOrWrongAuxError,
  detectNotDoublingCvcConsonantError,
} from "./present-continuous-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG921Error(text: string): string | undefined {
  if (detectKeepingFinalEBeforeIngError(text)) {
    return "در افعال مختوم به e خاموش (write, type, drive, come)، پیش از افزودن ing باید حرف e را حذف کنید: writing, typing, driving, coming.";
  }
  if (detectNotDoublingCvcConsonantError(text)) {
    return "در افعال کوتاه با الگوی CVC (hit, sit, swim, run)، حرف بی‌صدای آخر را تکرار کنید: hitting, sitting, swimming, running.";
  }
  if (detectMissingBeOrWrongAuxError(text)) {
    return "فعل کمکی حال استمراری am/is/are است (نه do/does)؛ همچنین برای I am not شکل مخفف amn't وجود ندارد (از I'm not استفاده کنید).";
  }
  if (detectDoublingWxyOrEatingError(text)) {
    return "حروف w, x, y (مثل snowing, playing) و افعال دوصداداری (مثل eating) هنگام افزودن ing حرف آخرشان تکرار نمی‌شود.";
  }
  return undefined;
}

function checkSpellingSentences(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG921SpellingSentences(trimmed);
  const specificErr = diagnoseG921Error(trimmed);
  return [
    mkCheck(
      "g9-2-1-drop-e-cvc",
      "به کار بردن هم‌زمان یک فعل با حذف e و یک فعل با تکرار صامت CVC",
      a.hasDropEVersusCvcPair,
      "هر دو قاعدهٔ املایی -ing (حذف e و تکرار صامت CVC) به‌درستی به کار رفته‌اند.",
      "در جمله‌ها حداقل یک فعل مانند writing/typing/driving/coming و یک فعل مانند swimming/sitting/running/hitting بیاورید.",
    ),
    mkCheck(
      "g9-2-1-be-ing",
      "رعایت ساختار am/is/are + Verb-ing",
      a.hasPresentContinuousBe,
      "ترکیب am/is/are همراه با فعل -ing به‌درستی نوشته شده است.",
      "پیش از فعل -ing حتماً یکی از am / is / are را بیاورید؛ مثلاً She is writing and he is swimming.",
    ),
    mkCheck(
      "g9-2-1-spell-clean",
      "پرهیز از خطای writeing، swiming، snowwing و حذف فعل be",
      a.hasNoErrors,
      "هیچ خطای املایی یا ساختاری در زمان حال استمراری دیده نشد.",
      specificErr ?? "املای افعال -ing و حضور فعل am/is/are را دوباره بررسی کنید.",
    ),
  ];
}

function checkQuestionNegative(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG921QuestionNegative(trimmed);
  const specificErr = diagnoseG921Error(trimmed);
  return [
    mkCheck(
      "g9-2-1-neg-form",
      "ساخت یک جملهٔ منفی با am not / isn't / aren't + Verb-ing",
      a.hasValidNegative,
      "جملهٔ منفی زمان حال استمراری به‌درستی ساخته شده است.",
      "یک جملهٔ منفی بنویسید؛ مثلاً I am not cooking یا He isn't coming.",
    ),
    mkCheck(
      "g9-2-1-q-form",
      "ساخت یک جملهٔ سؤالی با وارونگی Am/Is/Are + Subject + Verb-ing",
      a.hasValidQuestion,
      "جملهٔ سؤالی زمان حال استمراری با وارونگی درست نوشته شده است.",
      "یک سؤال با Am/Is/Are در ابتدا بنویسید؛ مثلاً Are you writing now? یا Is it snowing?",
    ),
    mkCheck(
      "g9-2-1-qn-clean",
      "پرهیز از do/does، amn't و خطاهای املایی -ing",
      a.hasNoErrors,
      "ساختار منفی و سؤالی زمان حال استمراری کاملاً صحیح و بدون خطاست.",
      specificErr ?? "مطمئن شوید از do/does یا amn't استفاده نکرده‌اید و املای -ing درست است.",
    ),
  ];
}

export function checkPresentContinuousG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-2-1-question-negative"
      ? checkQuestionNegative(trimmed)
      : checkSpellingSentences(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
