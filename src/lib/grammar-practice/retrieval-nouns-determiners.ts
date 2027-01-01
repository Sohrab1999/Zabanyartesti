/**
 * بررسی‌کنندهٔ ساختاری آفلاین و کمکی برای تمرین بازیابی ۲بخشی مبحث `l1-g2`:
 * ۱) عبارت اسمی جمرساک (`nouns-jamersak-phrase`) با معرف + حداقل ۳ ردهٔ صفت + ترتیب درست + اسم
 * ۲) جملهٔ جمع استثنای منبع (`nouns-exception-plural`) با تفکیک جمع درست، شکل غلط و نبود a/an پیش از جمع
 */

import { analyzeJamersakPhrase, JAMERSAK_CATEGORY_LABEL_FA } from "./jamersak-order";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const EXCEPTION_PLURAL_RE =
  /\b(roofs|beliefs|pianos|sheep|series|species|men|children|mice|wives|knives)\b/i;

const WRONG_PLURAL_RE =
  /\b(sheeps|pianoes|rooves|roofes|beliefes|childs|childrens|mouses|wifes|knifes)\b/i;

const SINGULAR_ARTICLE_BEFORE_PLURAL_RE =
  /\b(?:a|an)\s+(roofs|beliefs|pianos|sheep|series|species|men|children|mice|wives|knives)\b(?!'s)/i;

function checkJamersakPhraseRetrieval(
  sentence: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const analysis = analyzeJamersakPhrase(sentence);
  const categoryLabels = analysis.distinctCategories
    .map((c) => JAMERSAK_CATEGORY_LABEL_FA[c])
    .join("، ");
  const hasThreeCategories = analysis.distinctCategories.length >= 3;
  const orderPassed = analysis.isOrderValid && analysis.adjectiveTokens.length > 0;

  const checks: RetrievalCheckItem[] = [
    {
      id: "jamersak-determiner",
      labelFa: "وجود معرف در ابتدای عبارت",
      passed: analysis.hasLeadingDeterminer,
      severity: analysis.hasLeadingDeterminer ? "pass" : "hint",
      feedbackFa: analysis.hasLeadingDeterminer
        ? `معرف (${analysis.determinerWord}) به‌درستی در ابتدای عبارت اسمی آمده است.`
        : "عبارت را با یک معرف مانند a، an، the، this، that یا my آغاز کنید.",
    },
    {
      id: "jamersak-three-categories",
      labelFa: "حداقل ۳ صفت از رده‌های مختلف جمرساک",
      passed: hasThreeCategories,
      severity: hasThreeCategories ? "pass" : "hint",
      feedbackFa: hasThreeCategories
        ? `از ${analysis.distinctCategories.length} ردهٔ متمایز جمرساک (${categoryLabels}) استفاده شده است.`
        : "حداقل ۳ صفت از رده‌های مختلف جمرساک (کیفیت، اندازه، سن، رنگ، ملیت یا جنس) در عبارت به کار ببرید.",
    },
    {
      id: "jamersak-order",
      labelFa: "رعایت ترتیب دقیق جمرساک (چپ به راست)",
      passed: orderPassed,
      severity: orderPassed ? "pass" : "hint",
      feedbackFa: orderPassed
        ? "ترتیب صفات از چپ به راست دقیقاً مطابق رمز جمرساک است."
        : analysis.mismatchFa ??
          "صفات شناخته‌شده را از چپ به راست به ترتیب کیفیت ← اندازه ← سن ← رنگ ← ملیت ← جنس بچینید.",
    },
    {
      id: "jamersak-head-noun",
      labelFa: "وجود اسم در پایان عبارت اسمی",
      passed: analysis.hasTrailingNoun,
      severity: analysis.hasTrailingNoun ? "pass" : "hint",
      feedbackFa: analysis.hasTrailingNoun
        ? "اسم اصلی به‌درستی در پایان صفات قرار گرفته است."
        : "در پایان صفات یک اسم انگلیسی (مانند box، shirt، house یا bag) بنویسید.",
    },
  ];

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}

function checkExceptionPluralRetrieval(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const pluralMatch = lower.match(EXCEPTION_PLURAL_RE);
  const wrongMatch = lower.match(WRONG_PLURAL_RE);
  const articleClashMatch = lower.match(SINGULAR_ARTICLE_BEFORE_PLURAL_RE);

  const hasExceptionPlural = Boolean(pluralMatch);
  const noOvergeneralized = !wrongMatch;
  const noSingularArticle = !articleClashMatch;

  const checks: RetrievalCheckItem[] = [
    {
      id: "exception-plural-present",
      labelFa: "به‌کارگیری یکی از جمع‌های استثنا یا بی‌قاعدهٔ منبع",
      passed: hasExceptionPlural,
      severity: hasExceptionPlural ? "pass" : "hint",
      feedbackFa: hasExceptionPlural
        ? `اسم جمع «${pluralMatch![1]}» از جدول استثناها و بی‌قاعده‌های منبع در جمله به کار رفته است.`
        : "دست‌کم یکی از جمع‌های جدول منبع (roofs، beliefs، pianos، sheep، series، species، men، children، mice، wives یا knives) را در جمله بیاورید.",
    },
    {
      id: "no-overgeneralized-plural",
      labelFa: "نبود شکل جمع غلط تعمیم‌یافته",
      passed: noOvergeneralized,
      severity: noOvergeneralized ? "pass" : "hint",
      feedbackFa: noOvergeneralized
        ? "هیچ شکل جمع نادرست یا تعمیم‌یافته‌ای (مانند sheeps یا pianoes) در جمله دیده نشد."
        : `شکل جمع «${wrongMatch![1]}» نادرست است؛ از شکل صحیح جدول منبع (مانند sheep، pianos، roofs، beliefs، children، mice، wives یا knives) استفاده کنید.`,
    },
    {
      id: "no-a-an-before-plural",
      labelFa: "نبود حرف تعریف مفرد a / an پیش از اسم جمع",
      passed: noSingularArticle,
      severity: noSingularArticle ? "pass" : "hint",
      feedbackFa: noSingularArticle
        ? "حرف تعریف مفرد a / an به اشتباه پیش از اسم جمع قرار نگرفته است."
        : `پیش از اسم جمع (${articleClashMatch![1]}) از a / an استفاده نکنید؛ برای حالت جمع از عدد، many، some یا the استفاده کنید.`,
    },
  ];

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}

/** بررسی ساختاری آفلاین دو ورودی بازیابی مبحث اسم، جمع و معرف‌ها (`l1-g2`) */
export function checkNounsDeterminersRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  if (field.targetTense === "nouns-jamersak-phrase") {
    return checkJamersakPhraseRetrieval(sentence, field, disclaimerFa);
  }
  return checkExceptionPluralRetrieval(sentence, lower, field, disclaimerFa);
}
