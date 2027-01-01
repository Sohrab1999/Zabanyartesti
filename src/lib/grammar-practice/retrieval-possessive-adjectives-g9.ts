/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-3-2] (صفات ملکی — پایه نهم).
 * بخش ۱: یک پرسش با Whose + اسم و پاسخ آن همراه با صفت ملکی پیش از اسم.
 * بخش ۲: یک جمله دربارهٔ یک حیوان یا شیء با صفت ملکی its (بدون آپاستروف) پیش از اسم.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG932ItsSentence,
  analyzeG932WhoseQa,
  detectDoubleDeterminerError,
  detectItsApostropheError,
  detectSubjectPronounBeforeNounError,
  detectWhoseVsWhosError,
} from "./possessive-adjectives-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG932Error(text: string): string | undefined {
  if (detectItsApostropheError(text)) {
    return "عبارت it's مخفف it is است؛ پیش از اسم برای «مال آن» باید its بدون آپاستروف بنویسید (Its tail is short.).";
  }
  if (detectDoubleDeterminerError(text)) {
    return "صفات ملکی خودشان تعیین‌کننده (determiner) هستند؛ بنابراین a، an یا the را کنار آن‌ها نیاورید (my car، نه the my car).";
  }
  if (detectWhoseVsWhosError(text)) {
    return "who's مخفف who is است؛ برای پرسش مالکیت پیش از اسم از Whose بدون آپاستروف استفاده کنید (Whose wallet is this?).";
  }
  if (detectSubjectPronounBeforeNounError(text)) {
    return "پیش از اسم نباید ضمیر فاعلی (they, he, we, I) بیاورید؛ از صفت ملکی متناظر (their, his, our, my) استفاده کنید.";
  }
  return undefined;
}

function checkWhoseQa(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG932WhoseQa(trimmed);
  const specificErr = diagnoseG932Error(trimmed);
  return [
    mkCheck(
      "g9-3-2-whose-q",
      "ساخت یک پرسش مالکیت با الگوی Whose + اسم",
      a.hasWhoseQuestion,
      "پرسش مالکیت با Whose و اسم پس از آن به‌درستی ساخته شده است.",
      "یک سؤال با Whose + اسم بنویسید؛ مثلاً Whose wallet is this? یا Whose bag is that?",
    ),
    mkCheck(
      "g9-3-2-poss-ans",
      "پاسخ دادن با یک صفت ملکی (my/your/his/her/its/our/their) پیش از اسم",
      a.hasPossessiveAnswer,
      "صفت ملکی در جایگاه تعیین‌کننده پیش از اسم به‌درستی به کار رفته است.",
      "در پاسخ از یک صفت ملکی پیش از اسم استفاده کنید؛ مثلاً It's his wallet. یا It's our car.",
    ),
    mkCheck(
      "g9-3-2-whose-clean",
      "پرهیز از Who's، تعیین‌کنندهٔ دوتایی (the my) و ضمیر فاعلی پیش از اسم",
      a.hasNoErrors,
      "هیچ خطایی در ساختار Whose و صفت ملکی دیده نشد.",
      specificErr ?? "مطمئن شوید Whose بدون آپاستروف است و کنار صفت ملکی حرف تعریف a/the نیاورده‌اید.",
    ),
  ];
}

function checkItsSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG932ItsSentence(trimmed);
  const specificErr = diagnoseG932Error(trimmed);
  return [
    mkCheck(
      "g9-3-2-its-word",
      "استفاده از صفت ملکی its (بدون آپاستروف)",
      a.hasItsDeterminer,
      "املای صفت ملکی its بدون آپاستروف کاملاً درست است.",
      "دربارهٔ یک حیوان یا شیء با its (بدون آپاستروف) بنویسید؛ مثلاً Its tail is short.",
    ),
    mkCheck(
      "g9-3-2-its-noun",
      "آوردن یک اسم بلافاصله پس از its (نقش تعیین‌کننده)",
      a.hasNounAfterIts,
      "اسم به‌درستی پس از صفت ملکی its آمده است.",
      "بعد از its یک اسم بیاورید؛ مثلاً Its ears are long. یا Its color is white.",
    ),
    mkCheck(
      "g9-3-2-its-clean",
      "پرهیز از خطای It's به جای Its و خطای تعیین‌کنندهٔ دوتایی",
      a.hasNoErrors,
      "جمله با صفت ملکی its کاملاً سالم و بدون خطاست.",
      specificErr ?? "مطمئن شوید به جای its (مالِ آن) از it's (مخفف it is) استفاده نکرده‌اید.",
    ),
  ];
}

export function checkPossessiveAdjectivesG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-3-2-its-sentence"
      ? checkItsSentence(trimmed)
      : checkWhoseQa(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
