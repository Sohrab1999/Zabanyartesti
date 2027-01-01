/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-2-2] (بیان مالکیت انسان و اشیاء — پایه نهم).
 * بخش ۱: دو ترکیب مالکیتی جاندار (یکی مفرد با 's و یکی جمعِ مختوم به -s فقط با آپاستروف ').
 * بخش ۲: یک ترکیب مالکیتی شیء به شیء با ساختار the + جزء + of + the/that + کل.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG922GenitivePair,
  analyzeG922OfPhrase,
  detectDoubleSOnPluralNounError,
  detectReversedOrderInOfOrSError,
  detectUsingOfForPeopleError,
  detectUsingSForInanimateObjectError,
} from "./possession-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG922Error(text: string): string | undefined {
  if (detectUsingSForInanimateObjectError(text)) {
    return "برای تعلق شیء به شیء (table, house, class) از of استفاده کنید: the legs of the table، نه the table's legs.";
  }
  if (detectUsingOfForPeopleError(text)) {
    return "برای مالکیت انسان یا حیوان از of استفاده نکنید؛ مالک را به ابتدا بیاورید و 's اضافه کنید: Ali's book، My sister's backpack.";
  }
  if (detectDoubleSOnPluralNounError(text)) {
    return "برای اسم جمعِ مختوم به s فقط یک آپاستروف (') بگذارید و دوباره s اضافه نکنید: students' books، sisters' backpacks.";
  }
  if (detectReversedOrderInOfOrSError(text)) {
    return "ترتیب اجزا جابه‌جا شده است: در 's اول مالک (Dog's collar) و در of اول جزء/مملوک (the legs of the table) می‌آید.";
  }
  return undefined;
}

function checkGenitivePair(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG922GenitivePair(trimmed);
  const specificErr = diagnoseG922Error(trimmed);
  return [
    mkCheck(
      "g9-2-2-singular-s",
      "نوشتن یک ترکیب مالکیتی برای انسان یا حیوان مفرد با 's",
      a.hasSingularGenitive,
      "ترکیب مالکیتی مفرد با 's به‌درستی به کار رفته است.",
      "یک ترکیب مالکیتی مفرد بنویسید؛ مثلاً Ali's book یا my sister's backpack یا dog's collar.",
    ),
    mkCheck(
      "g9-2-2-plural-apos",
      "نوشتن یک ترکیب مالکیتی برای اسم جمعِ -s-دار فقط با آپاستروف '",
      a.hasPluralApostrophe,
      "قرارگیری آپاستروف برای اسم جمعِ مختوم به s کاملاً دقیق است.",
      "یک ترکیب مالکیتی جمع با آپاستروف تنها بنویسید؛ مثلاً the students' books یا my brothers' room.",
    ),
    mkCheck(
      "g9-2-2-gen-clean",
      "پرهیز از s's در اسم جمع و حفظ ترتیب درست مالک و مملوک",
      a.hasNoErrors,
      "هیچ خطایی در کاربرد 's و آپاستروف جمع دیده نشد.",
      specificErr ?? "مطمئن شوید جمع‌های باقاعده با آپاستروف تنها (students') و ترتیب «مالک + 's + مملوک» نوشته شده‌اند.",
    ),
  ];
}

function checkOfPhrase(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG922OfPhrase(trimmed);
  const specificErr = diagnoseG922Error(trimmed);
  return [
    mkCheck(
      "g9-2-2-of-structure",
      "ساخت یک عبارت مالکیتی شیء به شیء با الگوی the + جزء + of + the/that + کل",
      a.hasValidOfPhrase,
      "الگوی of برای تعلق شیء به شیء به‌درستی نوشته شده است.",
      "یک ترکیب شیء به شیء با of بنویسید؛ مثلاً the roof of the house یا the windows of the room.",
    ),
    mkCheck(
      "g9-2-2-of-order",
      "رعایت ترتیب درست «جزء پیش از کل» و نبود نام انسان بعد از of",
      a.hasProperNounOrder,
      "ترتیب اجزا و کاربرد of برای اشیاء بی‌جان کاملاً درست است.",
      specificErr ?? "در الگوی of ابتدا جزء/مملوک می‌آید و پس از of نام شیء کل قرار می‌گیرد (نه انسان).",
    ),
    mkCheck(
      "g9-2-2-of-clean",
      "پرهیز از خطای 's روی اشیاء بی‌جان و خطاهای رایج مالکیت",
      a.hasNoErrors,
      "عبارت مالکیتی شیء به شیء کاملاً سالم و بدون خطاست.",
      specificErr ?? "مطمئن شوید برای اشیاء بی‌جان از of و نه 's استفاده کرده‌اید.",
    ),
  ];
}

export function checkPossessionG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-2-2-of-object"
      ? checkOfPhrase(trimmed)
      : checkGenitivePair(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
