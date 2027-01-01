/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-1-3]` — القاب احترام (پایه هفتم، درس ۱).
 * ۱۰۰٪ قاعده‌محور، با پذیرش نقطه/بی‌نقطه (`Mr./Mr`, `Mrs./Mrs`, `Miss./Miss`, `Ms./Ms`) و بدون بک‌تیک خام در متن فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import { analyzeThreeIntroCards, analyzeTitlePositionSentence } from "./titles-of-respect";
import type { RetrievalPromptField } from "./types";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildThreeIntroCardsChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeThreeIntroCards(sentence);
  const mrOk = r.hasMrCard && !r.hasLowercaseTitle && !r.hasGenderMismatch;
  const mrsOk = r.hasMrsCard && !r.hasGenderMismatch && !r.hasWomenMismatch;
  const msOk = r.hasMsCard && !r.hasTitleAfterName && !r.hasGenderMismatch && !r.hasWomenMismatch;

  return [
    makeCheck(
      "g7-1-3-ret-mr",
      "کارت پزشک آقا با لقب Mr. (یا Mr) پیش از نام خانوادگی با حرف بزرگ M",
      mrOk,
      r.hasLowercaseTitle
        ? "القاب احترام (Mr. / Mrs. / Miss / Ms.) در انگلیسی همیشه با حرف بزرگ M نوشته می‌شوند."
        : r.hasGenderMismatch
          ? "بین جنسیت ضمیر/نقش و لقب ناهماهنگی دیده می‌شود؛ برای آقایان از Mr. و برای خانم‌ها از Mrs. / Miss / Ms. استفاده کنید."
          : mrOk
            ? "کارت معرفی پزشک آقا با لقب Mr. پیش از نام خانوادگی به‌درستی نوشته شده است."
            : "کارت اول را برای یک پزشک آقا با Mr. پیش از نام خانوادگی بنویسید؛ مانند: This is Mr. Ahmadi. He is a doctor.",
    ),
    makeCheck(
      "g7-1-3-ret-mrs",
      "کارت خانم متأهل با لقب Mrs. (یا Mrs) پیش از نام خانوادگی",
      mrsOk,
      r.hasWomenMismatch
        ? "تطابق وضعیت تأهل را بررسی کنید: برای خانم متأهل از Mrs.، برای خانم مجرد از Miss و در وضعیت نامشخص از Ms. استفاده می‌شود."
        : r.hasGenderMismatch
          ? "برای خانم متأهل از لقب Mrs. همراه با ضمیر She استفاده کنید (نه Mr.)."
          : mrsOk
            ? "کارت معرفی خانم متأهل با لقب Mrs. پیش از نام خانوادگی کاملاً درست است."
            : "کارت دوم را برای یک خانم متأهل با Mrs. پیش از نام خانوادگی اضافه کنید؛ مانند: Mrs. Karimi is married.",
    ),
    makeCheck(
      "g7-1-3-ret-ms",
      "کارت معلم خانم جدید (تأهل نامشخص) با لقب Ms. پیش از نام خانوادگی و جایگاه دقیق لقب",
      msOk,
      r.hasTitleAfterName
        ? "در انگلیسی لقب احترام همیشه پیش از نام خانوادگی می‌آید (مانند Ms. Naderi یا Mr. Karimi، نه Naderi Ms. و نه Karimi Mr.)."
        : r.hasWomenMismatch
          ? "وقتی از مجرد یا متأهل بودن معلم خانم جدید اطلاعی نداریم، باید از Ms. استفاده کنیم (نه Mrs. و نه Miss)."
          : msOk
            ? "کارت سوم با لقب Ms. و جایگاه درست لقب‌ها پیش از نام خانوادگی کاملاً دقیق است."
            : "کارت سوم را برای معلم خانم جدید (بدون اطلاعات تأهل) با Ms. پیش از نام خانوادگی بنویسید؛ مانند: Ms. Naderi is our new teacher.",
    ),
  ];
}

function buildTitlePositionSentenceChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeTitlePositionSentence(sentence);
  const posOk = r.hasCapitalizedTitleBeforeSurname && !r.hasLowercaseTitle && !r.hasTitleAfterName;
  const genderOk = !r.hasGenderMismatch && !r.hasWomenMismatch;
  const completeOk = r.hasBeVerb && r.wordCount >= 4 && !r.hasTitleAfterName && genderOk;

  return [
    makeCheck(
      "g7-1-3-ret-title-pos",
      "حضور یکی از القاب Mr. / Mrs. / Miss / Ms. با حرف بزرگ دقیقاً پیش از نام خانوادگی",
      posOk,
      r.hasTitleAfterName
        ? "لقب احترام را پیش از نام خانوادگی قرار دهید؛ الگوی درست Mr. Kamali یا Mrs. Kamali است نه Kamali Mr."
        : r.hasLowercaseTitle
          ? "حرف اول لقب احترام (M) را حتماً با حرف بزرگ بنویسید: Mr. / Mrs. / Miss / Ms."
          : posOk
            ? "لقب احترام با حرف بزرگ و دقیقاً پیش از نام خانوادگی قرار گرفته است."
            : "یکی از چهار لقب Mr.، Mrs.، Miss یا Ms. را با حرف بزرگ پیش از نام خانوادگی بیاورید؛ مانند: He is my teacher Mr. Kamali.",
    ),
    makeCheck(
      "g7-1-3-ret-gender",
      "هماهنگی جنسیت و وضعیت تأهل لقب با ضمیر و نقش جمله",
      genderOk,
      r.hasGenderMismatch
        ? "جنسیت ضمیر با لقب هم‌خوان نیست؛ He با Mr. و She با Mrs. / Miss / Ms. به کار می‌رود."
        : r.hasWomenMismatch
          ? "بین وضعیت تأهل ذکرشده در جمله و لقب خانم (Mrs. متأهل / Miss مجرد / Ms. نامشخص) ناهماهنگی وجود دارد."
          : "جنسیت و وضعیت تأهل لقب با ضمیر و بافت جمله کاملاً هماهنگ است.",
    ),
    makeCheck(
      "g7-1-3-ret-sentence",
      "کامل بودن جملهٔ معرفی با ساختار فعل to be (حداقل ۴ واژه)",
      completeOk,
      completeOk
        ? "جملهٔ معرفی از نظر ساختار فعل to be، طول جمله و جایگاه لقب کاملاً سالم است."
        : "یک جملهٔ معرفی کامل با فعل to be (حداقل ۴ واژه) بنویسید؛ مانند: She is my teacher Ms. Kamali.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-1-3]` (القاب احترام) */
export function checkTitlesOfRespectRetrievalSentence(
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
          "ابتدا کارت‌های معرفی یا جملهٔ انگلیسی خود را با القاب احترام بنویسید تا بررسی ساختاری انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-1-3-title-position-sentence"
      ? buildTitlePositionSentenceChecks(cleaned)
      : buildThreeIntroCardsChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
