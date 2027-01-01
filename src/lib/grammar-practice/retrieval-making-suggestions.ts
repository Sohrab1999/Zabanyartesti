/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-8-1]` (پیشنهاد دادن).
 * موقعیت «I feel thirsty.»: (۱) پیشنهاد نوشیدنی با How about / Let's و (۲) پاسخ مودبانه با I'd like some ...
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeDrinkSuggestionSentence,
  analyzeIdLikePreferenceReply,
  detectHowAboutVsLetsStructureError,
  detectIdLikeExpansionError,
  detectToOrIngAfterLetsError,
} from "./making-suggestions";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function buildDrinkSuggestionChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeDrinkSuggestionSentence(trimmed);
  const badLets = detectToOrIngAfterLetsError(trimmed);
  const badMix = detectHowAboutVsLetsStructureError(trimmed);

  const structureHint = badLets
    ? "پس از Let's فقط فعل ساده بیاورید؛ کاربرد to یا -ing (مانند Let's to drink یا Let's drinking) نادرست است."
    : badMix
      ? "ساختار دو الگو را جابه‌جا نکنید: بعد از How about از some + اسم استفاده کنید (نه فعل ساده) و بعد از Let's حتماً فعل ساده بیاورید."
      : "ساختار جمله را به یکی از دو شکل درست بسازید: How about some + نوشیدنی؟ یا Let's + فعل ساده + نوشیدنی.";

  return [
    mkCheck(
      "g7-8-1-sugg-starter",
      "آغاز با الگوی پیشنهاد درست (How about یا Let's)",
      a.hasValidStarter,
      "جمله به‌درستی با یکی از ساختارهای پیشنهادی درس ۸ (How about یا Let's) آغاز شده است.",
      "پیشنهاد خود را با How about ...? یا Let's ... آغاز کنید (مانند How about some orange juice? یا Let's have something to drink.).",
    ),
    mkCheck(
      "g7-8-1-sugg-structure",
      "رعایت ساختار درست How about some + اسم؟ یا Let's + فعل ساده",
      a.hasValidPatternStructure,
      "ترکیب دستوری الگو کاملاً دقیق است (بدون to/-ing پس از Let's و بدون فعل پس از How about).",
      structureHint,
    ),
    mkCheck(
      "g7-8-1-sugg-drink-context",
      "تناسب معنایی پیشنهاد نوشیدنی با موقعیت تشنگی",
      a.matchesThirstyDrinkContext,
      "پیشنهاد شما دقیقاً با موقعیت تشنگی متناسب است و به نوشیدنی اشاره دارد.",
      "برای پاسخ به I feel thirsty. یک نوشیدنی (مانند tea, milk, water, orange juice یا something to drink) را پیشنهاد دهید.",
    ),
  ];
}

function buildIdLikeReplyChecks(trimmed: string): RetrievalCheckItem[] {
  const p = analyzeIdLikePreferenceReply(trimmed);
  const badExpansion = detectIdLikeExpansionError(trimmed);

  const idLikeHint = badExpansion
    ? "دقت کنید I'd like مخفف I would like است (نه I had like یا I did like) و کلمهٔ like پس از I'd حذف نمی‌شود."
    : "در پاسخ از عبارت دقیق I'd like یا I would like به معنای «مایل هستم» استفاده کنید.";

  return [
    mkCheck(
      "g7-8-1-reply-id-like",
      "کاربرد دقیق I'd like یا I would like (بدون خطای had/did)",
      p.hasAccurateIdLike,
      "عبارت مودبانهٔ I'd like / I would like به‌درستی به کار رفته است.",
      idLikeHint,
    ),
    mkCheck(
      "g7-8-1-reply-some",
      "به‌کارگیری some پیش از نام خوراکی یا نوشیدنی",
      p.hasSomeBeforeNoun,
      "کلمهٔ some (به‌معنای مقداری) به‌درستی پیش از اسم خوراکی یا نوشیدنی آمده است.",
      "پیش از نام نوشیدنی یا خوراکی از کلمهٔ some استفاده کنید (مانند I'd like some tea, please.).",
    ),
    mkCheck(
      "g7-8-1-reply-item",
      "ذکر یک نوشیدنی یا خوراکی مشخص درس ۸",
      p.hasFoodOrDrinkNoun,
      "نام نوشیدنی یا خوراکی به‌طور واضح در پاسخ ذکر شده است.",
      "پس از I'd like some نام یک نوشیدنی یا خوراکی (مانند tea, milk, water, orange juice یا cake) بنویسید.",
    ),
  ];
}

export function checkMakingSuggestionsRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g7-8-1-id-like-preference-reply"
      ? buildIdLikeReplyChecks(trimmed)
      : buildDrinkSuggestionChecks(trimmed);

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
