/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-2-3]` (پایه هفتم، درس ۲، صفحه ۵۵).
 * محور ۱: ساخت یک ترکیب مالکیت مفرد جاندار (`Sara's bag`, `Ali's book`).
 * محور ۲: ساخت یک ترکیب مالکیت جمعِ s-دار (`girls' school`, `boys' bags`, `teachers' room`).
 */

import {
  analyzePluralPossessivePhrase,
  analyzeSingularPossessivePhrase,
} from "./meeting-possessive-s";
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

function buildSingularPossessiveChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeSingularPossessivePhrase(sentence);
  const ownerOk = r.hasSingularPossessiveOwner && !r.isToBeContractionOnly && !r.hasPersianOrderError;
  const nounOk = ownerOk && r.hasPossessedNounAfter;
  const apostropheOk = ownerOk && !r.hasPluralApostropheError && !r.usesPluralOwnerInstead;

  return [
    makeCheck(
      "g7-2-3-ret-sg-owner",
      "حضور مالک جاندار مفرد با 's (تمایز از مخفف He's / She's و ترتیب فارسی)",
      ownerOk,
      r.isToBeContractionOnly
        ? "در عباراتی مانند He's یا She's، نشانهٔ 's مخفف فعل is است نه مالکیت؛ نام مالک جاندار را با 's بنویسید (مانند Sara's bag)."
        : r.hasPersianOrderError
          ? "ترتیب مالکیت در انگلیسی برعکس فارسی است؛ ابتدا نام مالک جاندار و سپس اسم مملوک می‌آید (Sara's bag نه bag's Sara)."
          : ownerOk
            ? "مالک جاندار مفرد با 's به‌درستی و در جایگاه آغازین آمده است."
            : "نام یک مالک جاندار مفرد همراه با 's بنویسید؛ مانند: Sara's bag یا Ali's book.",
    ),
    makeCheck(
      "g7-2-3-ret-sg-noun",
      "آمدن اسم مملوک بلافاصله پس از 's (الگوی مالک + 's + مملوک)",
      nounOk,
      nounOk
        ? "اسم مملوک به‌درستی بلافاصله بعد از مالک + 's قرار گرفته است."
        : "بلافاصله پس از مالک + 's، اسم شیء یا نسبت را بنویسید؛ مانند: Sara's bag یا teacher's name.",
    ),
    makeCheck(
      "g7-2-3-ret-sg-apostrophe",
      "سلامت جایگاه آپاستروف مفرد (بدون s' جمع یا s's تکراری)",
      apostropheOk,
      r.hasPluralApostropheError || r.usesPluralOwnerInstead
        ? "این بخش مربوط به مالک مفرد است؛ از الگوی مالک مفرد + 's استفاده کنید (مانند Sara's bag نه girls' school یا students's)."
        : apostropheOk
          ? "جایگاه آپاستروف برای مالکیت مفرد کاملاً استاندارد است."
          : "برای مالک مفرد دقیقاً از 's در انتهای نام مالک استفاده کنید.",
    ),
  ];
}

function buildPluralPossessiveChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzePluralPossessivePhrase(sentence);
  const pluralOwnerOk = r.hasPluralSOwnerWithTrailingApostrophe && !r.usesSingularInstead;
  const noDoubleSOk = r.hasPluralSOwnerWithTrailingApostrophe && !r.hasDoubleSError;
  const nounOrderOk = pluralOwnerOk && r.hasPossessedNounAfter && !r.hasPersianOrderError;

  return [
    makeCheck(
      "g7-2-3-ret-pl-owner",
      "حضور اسم جمعِ s-دار با آپاستروف پس از s (مانند girls' یا boys')",
      pluralOwnerOk,
      r.usesSingularInstead
        ? "این شکل مربوط به مالک مفرد است؛ برای مالک جمعِ s-دار باید آپاستروف را بعد از s جمع بگذارید (مانند girls' school نه girl's school)."
        : pluralOwnerOk
          ? "مالک جمعِ s-دار با آپاستروف پس از s به‌درستی نوشته شده است."
          : "یک مالک جمعِ s-دار با آپاستروف در انتها بنویسید؛ مانند: girls' school یا boys' bags یا teachers' room.",
    ),
    makeCheck(
      "g7-2-3-ret-pl-no-double-s",
      "نبود s اضافه پس از آپاستروف (پرهیز از girls's یا students's)",
      noDoubleSOk,
      r.hasDoubleSError
        ? "وقتی اسم جمع خودش به s ختم می‌شود، دیگر s دوم نمی‌آید؛ فقط آپاستروف بعد از s بگذارید (girls' school نه girls's school)."
        : noDoubleSOk
          ? "قاعدهٔ حذف s تکراری در مالکیت جمع کاملاً رعایت شده است."
          : "پس از s جمع فقط علامت آپاستروف (') بگذارید و از افزودن s دوم خودداری کنید.",
    ),
    makeCheck(
      "g7-2-3-ret-pl-noun",
      "آمدن اسم مملوک پس از مالک جمع بدون ترتیب معکوس فارسی",
      nounOrderOk,
      r.hasPersianOrderError
        ? "در انگلیسی ابتدا مالک جمع و سپس اسم مملوک می‌آید (girls' school نه school's girls)."
        : nounOrderOk
          ? "ترکیب مالکیت جمع شما با ترتیب استاندارد انگلیسی کاملاً آماده است."
          : "پس از مالک جمعِ آپاستروف‌دار، اسم مملوک را بنویسید؛ مانند: girls' school یا teachers' room.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-2-3]` */
export function checkMeetingPossessiveRetrievalSentence(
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
          "ابتدا ترکیب مالکیت انگلیسی خود را بنویسید تا بررسی ساختاری مالکیت مفرد ('s) و جمع (s') انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-2-3-plural-possessive-phrase"
      ? buildPluralPossessiveChecks(cleaned)
      : buildSingularPossessiveChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
