/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-3-1]` (پایه هفتم، درس ۳، صفحات ۶۰ و ۶۱).
 * محور ۱: نوشتن یک تاریخ یا روز جدید با عدد ترتیبی مرکب به حروف (`the thirty-first day`, `the twenty-first of May`).
 * محور ۲: نوشتن یک عبارت رتبه با عدد ترتیبی ۱ تا ۱۲ به حروف (`the fifth student`, `the twelfth page`).
 */

import {
  analyzeCompoundOrdinalDatePhrase,
  analyzeRankOrdinalPhrase,
} from "./cardinal-ordinal-numbers";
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

function buildCompoundOrdinalDateChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeCompoundOrdinalDatePhrase(sentence);
  const structureOk =
    r.hasValidCompoundOrdinal && !r.hasAndOrMissingHyphen && !r.hasTeenTyError;
  const unitOrdinalOk =
    r.hasValidCompoundOrdinal && !r.hasRegularizedOrdinal && !r.hasCardinalInstead;
  const contextOk = r.hasLeadingThe && r.hasDateOrDayNoun && structureOk && unitOrdinalOk;

  return [
    makeCheck(
      "g7-3-1-ret-date-structure",
      "ساختار درست عدد ترتیبی مرکب با خط‌تیره و بدون کلمهٔ and",
      structureOk,
      r.hasAndOrMissingHyphen
        ? "در انگلیسی بین ده‌تایی و یکان کلمهٔ and نمی‌آید و باید خط‌تیره بگذارید (مانند thirty-first نه thirty and first یا thirty first)."
        : r.hasTeenTyError
          ? "املای ده‌تایی را بررسی کنید (twenty و thirty) و از صورت‌های نادرست -teen/-ty یا fourty پرهیز کنید."
          : structureOk
            ? "ساختار عدد ترتیبی مرکب با ده‌تایی ساده و خط‌تیره کاملاً دقیق است."
            : "یک عدد ترتیبی مرکب مانند twenty-first، twenty-second یا thirty-first با خط‌تیره به حروف انگلیسی بنویسید.",
    ),
    makeCheck(
      "g7-3-1-ret-date-unit",
      "شکل ترتیبی صحیح یکان (first / second / third بدون قیاس غلط یا ترتیبی‌کردن ده‌تایی)",
      unitOrdinalOk,
      r.hasRegularizedOrdinal
        ? "در اعداد ترتیبی مرکب فقط یکان ترتیبی می‌شود (thirty-first نه thirtieth-first و نه thirty-oneth / thirty-threeth)."
        : r.hasCardinalInstead
          ? "برای تاریخ و روز باید از عدد ترتیبی استفاده کنید نه عدد اصلی (the thirty-first day نه the thirty-one day)."
          : unitOrdinalOk
            ? "صورت ترتیبی رقم یکان و ساده‌ماندن ده‌تایی به‌درستی رعایت شده است."
            : "رقم یکان را به‌صورت ترتیبی استاندارد بنویسید (first، second، third، fourth...).",
    ),
    makeCheck(
      "g7-3-1-ret-date-context",
      "کامل بودن عبارت تاریخ یا روز همراه با the و واژهٔ روز یا ماه (day / date / of May)",
      contextOk,
      contextOk
        ? "عبارت تاریخ/روز شما همراه با حرف تعریف the و اسم مناسب کاملاً آماده است."
        : "عبارت را با the شروع کنید و پس از عدد ترتیبی، نام روز یا ماه بیاورید؛ مانند: the thirty-first day یا the twenty-first of May.",
    ),
  ];
}

function buildRankOrdinalChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeRankOrdinalPhrase(sentence);
  const theOk = r.hasLeadingThe;
  const ordinalOk =
    r.hasValidBasicOrdinal && !r.hasRegularizedOrdinal && !r.hasCardinalInstead && !r.hasTeenTyError;
  const nounOk = ordinalOk && r.hasNounAfterOrdinal;

  return [
    makeCheck(
      "g7-3-1-ret-rank-the",
      "حضور حرف تعریف the پیش از عدد ترتیبی رتبه",
      theOk,
      theOk
        ? "حرف تعریف the به‌درستی پیش از عدد ترتیبی قرار گرفته است."
        : "پیش از عدد ترتیبی رتبه، کلمهٔ the بیاورید؛ مانند: the fifth student یا the twelfth page.",
    ),
    makeCheck(
      "g7-3-1-ret-rank-ordinal",
      "املای صحیح عدد ترتیبی پایه ۱ تا ۱۲ (مانند first، third، fifth، twelfth)",
      ordinalOk,
      r.hasRegularizedOrdinal
        ? "صورت قیاسی نادرست است؛ به بی‌قاعده‌های third، fifth (نه fiveth) و twelfth (نه twelveth) توجه کنید."
        : r.hasCardinalInstead
          ? "برای بیان رتبه باید عدد ترتیبی به کار ببرید نه عدد اصلی (the fifth student نه the five student)."
          : ordinalOk
            ? "شکل و املای عدد ترتیبی پایه کاملاً استاندارد است."
            : "یک عدد ترتیبی پایه به حروف انگلیسی بنویسید؛ مانند: first، second، third، fifth یا twelfth.",
    ),
    makeCheck(
      "g7-3-1-ret-rank-noun",
      "آمدن اسم پس از عدد ترتیبی (مانند student، book، page یا class)",
      nounOk,
      nounOk
        ? "اسم پس از عدد ترتیبی به‌درستی قرار گرفته و عبارت رتبه کامل است."
        : "پس از عدد ترتیبی، یک اسم انگلیسی بنویسید؛ مانند: the fifth student یا the twelfth page.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-3-1]` */
export function checkCardinalOrdinalRetrievalSentence(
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
          "ابتدا عبارت انگلیسی خود را با اعداد ترتیبی به حروف بنویسید تا بررسی ساختاری تاریخ و رتبه انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-3-1-rank-ordinal-phrase"
      ? buildRankOrdinalChecks(cleaned)
      : buildCompoundOrdinalDateChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
