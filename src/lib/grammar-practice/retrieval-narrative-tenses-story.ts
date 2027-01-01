/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [story-g-1]
 * (زمان‌های روایت داستان — کتاب‌های داستان کوتاه hill-*).
 * بخش ۱: صحنه‌سازی با Past Continuous + رویداد اصلی با Past Simple همراه While/when.
 * بخش ۲: فلاش‌بک با Past Perfect (had + P.P.) همراه نقطهٔ اصلی داستان با Past Simple.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeStoryBackgroundSentence,
  analyzeStoryFlashbackSentence,
  detectStoryMissingFlashbackError,
  detectStoryStativeContinuousError,
  detectStoryV2AfterHadError,
  detectStoryWhileSimplePastError,
} from "./narrative-tenses-story";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseStoryG1Error(text: string): string | undefined {
  if (detectStoryV2AfterHadError(text)) {
    return "بعد از had همیشه شکل سوم فعل (P.P.) می‌آید، نه شکل دوم؛ مثلاً had already left / had gone / had seen.";
  }
  if (detectStoryStativeContinuousError(text)) {
    return "افعال حالتی (know, realize, believe, want) شکل استمراری نمی‌گیرند؛ به‌جای was realizing بنویسید realized.";
  }
  if (detectStoryWhileSimplePastError(text)) {
    return "برای عمل پس‌زمینهٔ در حال انجام بعد از while از Past Continuous (was/were + V-ing) استفاده کنید؛ مثلاً While he was walking, he found...";
  }
  if (detectStoryMissingFlashbackError(text)) {
    return "وقتی already/before نشان می‌دهد اتفاقی پیش از صحنهٔ اصلی تمام شده، از had + P.P. استفاده کنید؛ مثلاً the train had already left.";
  }
  return undefined;
}

function checkBackgroundSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryBackgroundSentence(trimmed);
  const specificErr = diagnoseStoryG1Error(trimmed);
  return [
    mkCheck(
      "story-g-1-past-continuous",
      "استفاده از گذشتهٔ استمراری (was/were + V-ing) برای پس‌زمینهٔ داستان",
      a.hasPastContinuous,
      "پس‌زمینهٔ در حال جریان با was/were + V-ing به‌درستی ساخته شده است.",
      "یک عمل پس‌زمینه با was/were + V-ing اضافه کنید؛ مثلاً While Mina was walking home, she found a key.",
    ),
    mkCheck(
      "story-g-1-past-simple-event",
      "استفاده از گذشتهٔ ساده (V2) برای رویداد اصلی یا ناگهانی",
      a.hasPastSimpleEvent && a.hasTimeLink,
      "رویداد اصلی با گذشتهٔ ساده و پیوند while/when درست است.",
      "یک رویداد کوتاه با فعل گذشته (found, saw, arrived, rang) همراه while یا when بیاورید.",
    ),
    mkCheck(
      "story-g-1-bg-clean",
      "پرهیز از گذشتهٔ ساده پس از while برای پس‌زمینه یا استمراری کردن فعل حالتی",
      a.hasNoErrors,
      "هیچ خطایی در ترکیب پس‌زمینه و رویداد اصلی دیده نشد.",
      specificErr ?? "مطمئن شوید افعال حالتی (realize/know) استمراری نشده و عمل پس‌زمینه was/were + V-ing دارد.",
    ),
  ];
}

function checkFlashbackSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryFlashbackSentence(trimmed);
  const specificErr = diagnoseStoryG1Error(trimmed);
  return [
    mkCheck(
      "story-g-1-past-perfect",
      "استفاده از گذشتهٔ کامل (had + P.P.) برای فلاش‌بک داستان",
      a.hasPastPerfect,
      "ساختار گذشتهٔ کامل (had + P.P.) برای اتفاق قبلی درست است.",
      "برای اتفاقی که پیش از صحنهٔ اصلی تمام شده بود، از had + P.P. استفاده کنید؛ مثلاً the train had already left.",
    ),
    mkCheck(
      "story-g-1-flashback-anchor",
      "پیوند فلاش‌بک با گذشتهٔ ساده و نشانهٔ زمانی (when/before/after/already)",
      a.hasPastSimpleAnchor && a.hasTimeCue,
      "زمان اصلی داستان و نشانهٔ تقدم زمانی به‌خوبی به هم متصل شده‌اند.",
      "فلاش‌بک را با یک فعل گذشتهٔ ساده (arrived, reached, realized) و نشانهٔ when/before/after/already وصل کنید.",
    ),
    mkCheck(
      "story-g-1-fb-clean",
      "پرهیز از شکل دوم پس از had و حفظ نقش فلاش‌بک",
      a.hasNoErrors,
      "شکل فعل بعد از had و توالی زمانی داستان کاملاً درست است.",
      specificErr ?? "دقت کنید بعد از had همیشه شکل سوم فعل (gone, seen, left, rested) قرار گیرد.",
    ),
  ];
}

export function checkNarrativeTensesStoryRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "story-g-1-flashback-perfect"
      ? checkFlashbackSentence(trimmed)
      : checkBackgroundSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
