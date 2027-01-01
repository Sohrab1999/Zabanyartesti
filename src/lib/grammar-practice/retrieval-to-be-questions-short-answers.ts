/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-4-2]` (پایه هفتم، درس ۴، صفحه ۷۳).
 * محور ۱: سؤالی کردن یک جملهٔ تازه با انتقال am/is/are به ابتدا (`Is this Ali's brother?`).
 * محور ۲: نوشتن پاسخ کوتاه مثبت با ضمیر فاعلی و شکل کامل فعل (`Yes, he is.`).
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import {
  analyzePositiveShortAnswer,
  analyzeToBeQuestionTransform,
} from "./to-be-questions-short-answers";
import type { RetrievalPromptField } from "./types";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildQuestionTransformChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeToBeQuestionTransform(sentence);
  const inversionOk = r.startsWithToBe && !r.hasNoInversionError;
  const orderOk = r.hasValidSubjectAndComplement && !r.hasPossessiveReversedError;
  const completeOk = inversionOk && orderOk && r.wordCount >= 3 && r.hasQuestionMark;

  return [
    makeCheck(
      "g7-4-2-ret-q-inversion",
      "انتقال فعل to be (Is / Are / Am) به ابتدای جملهٔ پرسشی",
      inversionOk,
      r.hasNoInversionError
        ? "در جملهٔ پرسشی باید فعل is/are/am را به ابتدای جمله و قبل از فاعل بیاورید؛ مانند: Is this Ali's brother?"
        : inversionOk
          ? "فعل to be به‌درستی به ابتدای جمله منتقل شده است."
          : "جملهٔ سؤالی را با فعل Is، Are یا Am آغاز کنید؛ مانند: Is this Ali's brother?",
    ),
    makeCheck(
      "g7-4-2-ret-q-structure",
      "ترتیب سالم فاعل، ادامهٔ جمله و مالکیت جاندار + 's + اسم",
      orderOk,
      r.hasPossessiveReversedError
        ? "در مالکیت انگلیسی ابتدا مالک جاندار + 's و سپس اسم می‌آید (Ali's brother نه brother's Ali)."
        : orderOk
          ? "ترتیب فاعل و ادامهٔ جملهٔ پرسشی کاملاً سالم است."
          : "پس از Is/Are/Am، فاعل و ادامهٔ جمله را کامل بنویسید؛ مانند: Is this Ali's brother? یا Is that your father?",
    ),
    makeCheck(
      "g7-4-2-ret-q-complete",
      "کامل بودن سؤال انگلیسی همراه با علامت سؤال (?)",
      completeOk,
      completeOk
        ? "سؤال بله/خیر شما با جابه‌جایی فعل و علامت سؤال کاملاً درست است."
        : "جملهٔ پرسشی کامل (حداقل ۳ واژه) بنویسید و در پایان آن علامت سؤال (?) قرار دهید.",
    ),
  ];
}

function buildPositiveShortAnswerChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzePositiveShortAnswer(sentence);
  const pronounOk = r.startsWithYes && !r.hasNounInsteadOfPronounError;
  const uncontractedOk = r.startsWithYes && !r.hasContractedPositiveError;
  const agreementOk = r.hasPronounBeAgreement && !r.hasPronounBeMismatch;

  return [
    makeCheck(
      "g7-4-2-ret-sa-pronoun",
      "شروع با Yes و استفاده از ضمیر فاعلی (he / she / I / it / they) به‌جای تکرار اسم",
      pronounOk,
      r.hasNounInsteadOfPronounError
        ? "در پاسخ کوتاه اسم سؤال را تکرار نکنید؛ به‌جای اسم از ضمیر فاعلی مناسب استفاده کنید (مانند Yes, he is. نه Yes, Ali is.)."
        : pronounOk
          ? "شروع پاسخ با Yes و جایگزینی اسم با ضمیر فاعلی به‌درستی انجام شده است."
          : "پاسخ کوتاه مثبت را با Yes, و سپس ضمیر فاعلی مناسب آغاز کنید؛ مانند: Yes, he is.",
    ),
    makeCheck(
      "g7-4-2-ret-sa-full-be",
      "استفاده از شکل کامل فعل to be بدون مخفف در پاسخ کوتاه مثبت",
      uncontractedOk,
      r.hasContractedPositiveError
        ? "در پاسخ کوتاه مثبت مخفف کردن فعل مجاز نیست؛ به‌جای he's / she's / I'm شکل کامل را بنویسید (Yes, he is.)."
        : uncontractedOk
          ? "قاعدهٔ ممنوعیت مخفف در پاسخ کوتاه مثبت کاملاً رعایت شده است."
          : "پس از Yes, و ضمیر فاعلی، شکل کامل فعل (is / am / are) را بنویسید.",
    ),
    makeCheck(
      "g7-4-2-ret-sa-agreement",
      "تطابق دقیق ضمیر فاعلی و فعل کامل (he/she/it is، I am، we/you/they are)",
      agreementOk,
      r.hasPronounBeMismatch
        ? "فعل to be با ضمیر فاعلی هماهنگ نیست؛ برای he/she/it از is، برای I از am و برای we/you/they از are استفاده کنید."
        : agreementOk
          ? "پاسخ کوتاه مثبت شما از نظر ضمیر، تطابق فعل و شکل کامل کاملاً استاندارد است."
          : "الگوی دقیق پاسخ کوتاه مثبت را بنویسید؛ مانند: Yes, he is. یا Yes, she is. یا Yes, I am.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-4-2]` */
export function checkToBeQuestionsShortAnswersRetrievalSentence(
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
          "ابتدا جملهٔ انگلیسی خود را بنویسید تا بررسی ساختاری سؤال با to be و پاسخ کوتاه مثبت انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-4-2-positive-short-answer"
      ? buildPositiveShortAnswerChecks(cleaned)
      : buildQuestionTransformChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
