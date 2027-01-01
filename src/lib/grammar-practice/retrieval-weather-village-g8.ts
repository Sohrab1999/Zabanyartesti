/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-6-1] (آب‌وهوا و توصیف روستا — پایه هشتم).
 * بخش ۱ و ۲: نوشتن دو جمله دربارهٔ هوای شهر یا روستای خود در دو فصل مختلف با الگوی It's + صفت (-y) + in + فصل.
 * پذیرش معادل fall برای autumn همراه با یادآوری واژهٔ مرجع جدول کتاب (autumn).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG861WeatherSeasonSentence,
  detectMissingItOrUsingThereForWeatherError,
  detectNounInsteadOfWeatherAdjError,
  detectWrongPrepositionBeforeSeasonError,
} from "./weather-village-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkSeasonWeather(trimmed: string, prefix: string, sampleEn: string): RetrievalCheckItem[] {
  const a = analyzeG861WeatherSeasonSentence(trimmed);
  const missingItErr = detectMissingItOrUsingThereForWeatherError(trimmed);
  const nounErr = detectNounInsteadOfWeatherAdjError(trimmed);
  const prepErr = detectWrongPrepositionBeforeSeasonError(trimmed);
  return [
    mkCheck(
      `${prefix}-it`,
      "آغاز جمله با ضمیر آب‌وهوا (It's / It is، نه There is)",
      a.hasItSubject,
      "جمله به‌درستی با ضمیر آب‌وهوای It's / It is آغاز شده است.",
      missingItErr
        ? "برای بیان وضعیت هوا از There is استفاده نکنید و فاعل را نیندازید؛ حتماً با It's شروع کنید."
        : `جمله را با It's آغاز کنید؛ مثلاً ${sampleEn}`,
    ),
    mkCheck(
      `${prefix}-adj`,
      "استفاده از صفت هوای استاندارد (-y-دار مانند sunny / rainy / snowy)",
      a.hasWeatherAdj,
      "صفت وضعیت هوا به‌درستی در شکل صفتی به کار رفته است.",
      nounErr
        ? "پس از It's شکل صفت (-y-دار) بیاورید نه اسم (rainy به جای rain، و sunny/foggy با دو حرف بی‌صدا)."
        : `پس از It's یک صفت آب‌وهوا بنویسید؛ مثلاً ${sampleEn}`,
    ),
    mkCheck(
      `${prefix}-season`,
      "آوردن حرف اضافهٔ درست in پیش از نام فصل (in spring / summer / autumn / winter)",
      a.hasInSeason,
      a.usesFallAlias
        ? "حرف اضافهٔ in پیش از فصل درست است (یادآوری: در جدول کتاب به جای fall واژهٔ autumn آمده است)."
        : "حرف اضافهٔ درست in پیش از نام فصل رعایت شده است.",
      prepErr
        ? "پیش از فصل‌های سال هرگز از on یا at استفاده نکنید؛ فقط حرف اضافهٔ in درست است (in winter / in summer)."
        : "در ادامهٔ جمله، فصل را با حرف اضافهٔ in اضافه کنید (مثلاً in spring یا in winter).",
    ),
  ];
}

export function checkWeatherVillageG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const isSecond = field.targetTense === "g8-6-1-season-two";
  const checks = isSecond
    ? checkSeasonWeather(trimmed, "g8-6-1-s2", "It's snowy and cold in winter.")
    : checkSeasonWeather(trimmed, "g8-6-1-s1", "It's sunny and hot in summer.");
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
