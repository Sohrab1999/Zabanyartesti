/**
 * بررسی‌کنندهٔ ساختاری آفلاین و قاعده‌محور برای تمرین بازیابی ۲بخشی
 * در مبحث اسامی قابل شمارش و غیرقابل شمارش (`grade-11:g11-1-1`):
 * ۱) ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ ص ۲۲، و ۲) جمله با news / mathematics / physics با فعل مفرد.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const PLURAL_COUNT = "(?:[2-9]|\\d{2,}|two|three|four|five|six|seven|eight|nine|ten|several|many|some)";
const PLURAL_UNIT =
  "(kilos|loaves|pieces|packets|cartons|glasses|cans|jars|bowls|bottles|drops|cups|bags|sheets|slices|tubes|boxes|bars)";
const UNCOUNTABLE_NOUN =
  "(?:milk|meat|bread|advice|information|water|tea|coffee|sugar|rice|soap|chocolate|jam|paper|cheese|cake|soup|butter|oil|toothpaste|wood|salt|flour|snow|honey|juice|soda|ice|gold|sand|dust|rain|fruit|furniture|homework|money|traffic|help|luck|music|salad|blood|steam|smoke|cement)";

const PLURAL_MEASURE_PHRASE_RE = new RegExp(
  `\\b${PLURAL_COUNT}\\s+${PLURAL_UNIT}\\s+of\\s+(?:[a-z]+\\s+)?${UNCOUNTABLE_NOUN}\\b`,
  "gi",
);

const PLURALIZED_UNCOUNTABLE_TRAP_RE =
  /\b(?:milks|meats|breads|advices|informations|waters|rices|sugars|soaps|chocolates|jams|papers|cheeses|butters|toothpastes|furnitures|homeworks|traffics|honeys|juices|flours|salts|snows|moneys)\b/i;

const SINGULAR_UNIT_AFTER_PLURAL_RE =
  /\b(?:[2-9]|\d{2,}|two|three|four|five|six|seven|eight|nine|ten|several|many)\s+(?:kilo|loaf|piece|packet|carton|glass|can|jar|bowl|bottle|drop|cup|bag|sheet|slice|tube|box|bar)\s+of\b/i;

const S_SINGULAR_NOUN_RE = /\b(?:news|mathematics|physics|economics|gymnastics|mumps)\b/i;

const THERE_SINGULAR_WITH_S_NOUN_RE =
  /\bthere\s+(?:is|isn't|is\s+not|was|wasn't|was\s+not)\b[^.!?]{0,40}\b(?:news|mathematics|physics|economics|gymnastics|mumps)\b/i;

const S_NOUN_SINGULAR_VERB_RE =
  /\b(?:news|mathematics|physics|economics|gymnastics|mumps)\b(?:\s+(?:today|tonight|yesterday|about\s+[a-z\s]{2,20}))?\s+(?:is|isn't|is\s+not|was|wasn't|was\s+not|has|hasn't|has\s+not|seems|becomes|looks|sounds|helps|makes|teaches|interests|matters)\b/i;

const PLURAL_VERB_TRAP_RE =
  /\bthere\s+(?:are|aren't|are\s+not|were|weren't|were\s+not)\b[^.!?]{0,40}\b(?:news|mathematics|physics|economics|gymnastics|mumps)\b|\b(?:news|mathematics|physics|economics|gymnastics|mumps)\b(?:\s+(?:today|tonight|yesterday))?\s+(?:are|aren't|are\s+not|were|weren't|were\s+not|have|haven't|have\s+not|seem|become|look|sound)\b/i;

const ARTICLE_BEFORE_S_NOUN_TRAP_RE =
  /\b(?:a|an|many|several|two|three)\s+(?:good\s+|bad\s+|new\s+|great\s+|interesting\s+)?(?:news|mathematics|physics|economics|gymnastics|mumps)\b/i;

/** بررسی ساختاری بازیابی مبحث اسامی قابل/غیرقابل شمارش (`grade-11:g11-1-1`) */
export function checkCountableUncountableRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const checks: RetrievalCheckItem[] = [];

  if (field.targetTense === "g11-1-1-measure-units") {
    const matches = Array.from(lower.matchAll(PLURAL_MEASURE_PHRASE_RE));
    const distinctUnits = new Set(matches.map((m) => (m[1] ?? "").toLowerCase()));
    const hasEnoughPhrases = matches.length >= 3;
    const hasPluralizedNoun = PLURALIZED_UNCOUNTABLE_TRAP_RE.test(lower);
    const hasSingularUnitTrap = SINGULAR_UNIT_AFTER_PLURAL_RE.test(lower);
    const noStructuralTrap = !hasPluralizedNoun && !hasSingularUnitTrap;
    const hasUnitVariety = distinctUnits.size >= 3;

    checks.push(
      {
        id: "g11-1-1-measure-count",
        labelFa: "ساخت دست‌کم ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ ص ۲۲",
        passed: hasEnoughPhrases,
        severity: hasEnoughPhrases ? "pass" : "hint",
        feedbackFa: hasEnoughPhrases
          ? "حداقل ۳ عبارت صحیح با الگوی «عدد + واحد شمارش جمع + of + اسم غیرقابل‌شمارش» نوشته شده است."
          : "پیشنهاد: ۳ عبارت با عددِ بزرگ‌تر از ۱ و واحد شمارش جمع بنویسید؛ مثلاً three glasses of milk, two loaves of bread, two pieces of advice.",
      },
      {
        id: "g11-1-1-measure-clean",
        labelFa: "جمع بستن واحد شمارش (نه اسم غیرقابل‌شمارش)",
        passed: noStructuralTrap,
        severity: noStructuralTrap ? "pass" : "hint",
        feedbackFa: hasPluralizedNoun
          ? "دقت کنید: اسم غیرقابل‌شمارش هرگز -s جمع نمی‌گیرد (milk / meat / bread / advice ✓، نه milks / meats / breads / advices ✗)."
          : hasSingularUnitTrap
            ? "پس از عدد بزرگ‌تر از ۱، خودِ واحد شمارش باید جمع بسته شود (glasses / kilos / loaves / pieces ✓، نه three glass of ✗)."
            : "در همهٔ عبارت‌ها جمع به‌درستی روی واحد شمارش آمده و اسم غیرقابل‌شمارش مفرد مانده است.",
      },
      {
        id: "g11-1-1-measure-variety",
        labelFa: "تنوع دست‌کم ۳ واحد شمارش مختلف از جدول منبع",
        passed: hasUnitVariety,
        severity: hasUnitVariety ? "pass" : "hint",
        feedbackFa: hasUnitVariety
          ? "از ۳ واحد شمارش متفاوت جدول منبع به‌درستی استفاده کرده‌اید."
          : "برای تثبیت جدول ۱۸گانهٔ ص ۲۲، از ۳ واحد شمارش متفاوت (مانند glasses، loaves، pieces، kilos، bars یا bottles) استفاده کنید.",
      },
    );
  } else {
    const hasSNoun = S_SINGULAR_NOUN_RE.test(lower);
    const hasSingularVerb = THERE_SINGULAR_WITH_S_NOUN_RE.test(lower) || S_NOUN_SINGULAR_VERB_RE.test(lower);
    const hasPluralVerbTrap = PLURAL_VERB_TRAP_RE.test(lower);
    const hasArticleTrap = ARTICLE_BEFORE_S_NOUN_TRAP_RE.test(lower);
    const noTrap = !hasPluralVerbTrap && !hasArticleTrap;
    const hasCompleteFrame = words.length >= 4;

    checks.push(
      {
        id: "g11-1-1-s-noun-singular",
        labelFa: "کاربرد news / mathematics / physics با فعل مفرد (جدول ص ۲۴)",
        passed: hasSNoun && hasSingularVerb,
        severity: hasSNoun && hasSingularVerb ? "pass" : "hint",
        feedbackFa: hasSNoun && hasSingularVerb
          ? "اسم به‌ظاهر جمع جدول ص ۲۴ به‌درستی با فعل مفرد به کار رفته است."
          : "پیشنهاد: یک جمله با news، mathematics، physics یا economics و فعل مفرد (is / isn't / was / has) بنویسید؛ مثلاً Sadly, there isn't any good news today.",
      },
      {
        id: "g11-1-1-s-noun-clean",
        labelFa: "نبود فعل جمع (are/were/have) یا a/an پیش از news و رشته‌های -sدار",
        passed: noTrap,
        severity: noTrap ? "pass" : "hint",
        feedbackFa: hasPluralVerbTrap
          ? "با وجود حرف s در پایان news / mathematics / physics، این اسامی غیرقابل‌شمارش و مفردند و فعل مفرد می‌گیرند (is / isn't / was ✓، نه are / were ✗)."
          : hasArticleTrap
            ? "پیش از اسامی غیرقابل‌شمارش مانند news از a / an یا many استفاده نمی‌کنیم (some good news / a piece of news ✓)."
            : "هیچ فعل جمع یا حرف تعریف نادرستی کنار اسم -sدار دیده نشد.",
      },
      {
        id: "g11-1-1-s-noun-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل و واضحی با تطابق فعل مفرد نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری (حداقل ۴ واژه) با فاعل و فعل مفرد بنویسید.",
      },
    );
  }

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
