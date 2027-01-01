/**
 * بررسی‌کنندهٔ ساختاری آفلاین برای تمرین بازیابی ۲بخشی مبحث اعداد و ترتیب جمله (`grade-11:g11-1-3`):
 * ۱) جملهٔ کامل با «عدد + صفت + اسم جمع» و ترتیب «حالت + مکان + زمان»،
 * ۲) سؤال با «How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش».
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const NUM_WORD =
  "(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-(?:one|two|three|four|five|six|seven|eight|nine))?|[2-9]|[1-9]\\d+)";
const ADJ_WORD =
  "(?:interesting|good|new|old|big|small|nice|famous|useful|cheap|expensive|red|blue|green|fresh|warm|cold|great|beautiful|lovely|important|wonderful|short|long|funny|exciting|large|tall|heavy|clean|modern|ancient|english|persian|story|science|colorful|delicious|simple|different)";
const NUM_ADJ_NOUN_RE = new RegExp(`\\b${NUM_WORD}(?:\\s+(?:hundred|thousand|million))?\\s+${ADJ_WORD}\\s+([a-z]+)\\b`, "i");
const DET_BETWEEN_TRAP_RE = new RegExp(
  `\\b${NUM_WORD}\\s+(?:the|these|those|this|that|my|your|his|her|our|their|from|in|at|on|a|an)\\b`, "i",
);
const PLURAL_HUNDRED_TRAP_RE = new RegExp(`\\b${NUM_WORD}\\s+(?:hundreds|thousands|millions|billions)\\b`, "i");
const MISSING_HYPHEN_TRAP_RE = /\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(?:one|two|three|four|five|six|seven|eight|nine)\b/i;
const EXTRA_HYPHEN_NOUN_TRAP_RE = /\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-[a-z]+-[a-z]+\b/i;

const MANNER_RE =
  /\b(?:happily|slowly|quickly|carefully|quietly|well|fast|hard|fluently|easily|nicely|loudly|politely|clearly|neatly|calmly|eagerly|safely)\b/i;
const PLACE_RE =
  /\b(?:at\s+the\s+park|in\s+the\s+park|at\s+school|in\s+the\s+library|at\s+the\s+library|on\s+the\s+street|at\s+home|in\s+the\s+classroom|in\s+the\s+room|in\s+tehran|in\s+the\s+shop|at\s+the\s+bookstore|in\s+the\s+bookstore|in\s+the\s+garden|in\s+the\s+kitchen|at\s+the\s+market|in\s+the\s+city|at\s+work|in\s+the\s+living\s+room|at\s+the\s+stadium)\b/i;
const TIME_RE =
  /\b(?:right\s+now|now|today|yesterday|last\s+week|last\s+night|this\s+morning|every\s+day|on\s+fridays|on\s+mondays|in\s+the\s+morning|every\s+morning|every\s+evening|last\s+year|this\s+week|last\s+summer)\b/i;
const DOUBLE_NEG_FREQ_RE =
  /\b(?:(?:don't|doesn't|didn't|do\s+not|does\s+not|did\s+not|isn't|aren't|wasn't|weren't|can't|cannot|won't|not)\b[^.!?]{0,25}\b(?:rarely|seldom|hardly|barely|scarcely|never)|(?:rarely|seldom|hardly|barely|scarcely|never)\b[^.!?]{0,18}\b(?:don't|doesn't|didn't|not|no))\b/i;

const PLURAL_UNITS = "cups|glasses|bottles|loaves|pieces|kilos|slices|bars|bags|bowls|boxes|cans|jars|plates|tubes|liters|packets|cartons";
const SINGULAR_UNITS = "cup|glass|bottle|loaf|piece|kilo|slice|bar|bag|bowl|box|can|jar|plate|tube|liter|packet|carton";
const UNCOUNT_NOUNS = "coffee|tea|milk|water|bread|meat|rice|sugar|cheese|cake|soup|juice|honey|butter|soap|chocolate|oil|advice|information|news|paper|jam|salt|flour";

const HOW_MANY_MEASURE_RE = new RegExp(`^how\\s+many\\s+(?:${PLURAL_UNITS})\\s+of\\s+(?:${UNCOUNT_NOUNS})\\b`, "i");
const HOW_MUCH_UNIT_TRAP_RE = new RegExp(`\\bhow\\s+much\\s+(?:${PLURAL_UNITS}|${SINGULAR_UNITS})\\s+of\\b`, "i");
const SINGULAR_UNIT_TRAP_RE = new RegExp(`\\bhow\\s+many\\s+(?:${SINGULAR_UNITS})\\s+of\\b`, "i");
const PLURAL_UNCOUNT_TRAP_RE =
  /\bof\s+(?:coffees|teas|milks|waters|breads|meats|rices|sugars|cheeses|soups|juices|honeys|butters|soaps|oils|advices|informations|flours)\b/i;
const QUESTION_VERB_RE = /\bof\s+[a-z]+\s+(?:do|does|did|are|were|can|could|will|would|have|has|should)\b/i;
const IRREG_PLURALS = new Set(["children", "people", "men", "women", "teeth", "feet"]);

function isPluralCountable(word: string): boolean {
  const clean = word.toLowerCase();
  return IRREG_PLURALS.has(clean) || (clean.length >= 3 && clean.endsWith("s") && !/(?:ss|us|is)$/.test(clean));
}

function makeCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری بازیابی مبحث اعداد و ترتیب اجزای جمله (`grade-11:g11-1-3`) */
export function checkNumbersWordOrderRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "g11-1-3-number-adj-word-order") {
    const numMatch = lower.match(NUM_ADJ_NOUN_RE);
    const hasDetTrap = DET_BETWEEN_TRAP_RE.test(lower);
    const hasPluralHundred = PLURAL_HUNDRED_TRAP_RE.test(lower);
    const hasHyphenTrap = MISSING_HYPHEN_TRAP_RE.test(lower) || EXTRA_HYPHEN_NOUN_TRAP_RE.test(lower);
    const validNumAdj = Boolean(numMatch && isPluralCountable(numMatch[1] ?? "")) && !hasDetTrap && !hasPluralHundred && !hasHyphenTrap;

    const mMatch = MANNER_RE.exec(lower);
    const pMatch = PLACE_RE.exec(lower);
    const tMatch = TIME_RE.exec(lower);
    const hasAllThree = Boolean(mMatch && pMatch && tMatch);
    const validOrder = hasAllThree && mMatch!.index < pMatch!.index && (tMatch!.index < mMatch!.index || tMatch!.index > pMatch!.index);
    const hasDoubleNeg = DOUBLE_NEG_FREQ_RE.test(lower);

    checks = [
      makeCheck("g11-1-3-num-adj-plural", "الگوی «عدد + صفت + اسم جمع» بدون خط‌تیرهٔ غلط، معرف اضافی یا جمع‌بستن hundred/thousand", validNumAdj,
        "الگوی «عدد + صفت + اسم جمع قابل‌شمارش» با نگارش دقیق عدد به کار رفته است.",
        hasPluralHundred ? "بعد از عدد مشخص، hundred / thousand / million مفرد می‌مانند (three hundred books ✓، نه three hundreds ✗)."
          : hasDetTrap ? "بین عدد و اسم هیچ معرف یا حرف اضافه‌ای (the / these / my / from) نمی‌آید؛ فقط صفت می‌آید (four interesting books ✓)."
            : hasHyphenTrap ? "در اعداد ۲۱ تا ۹۹ خط‌تیره فقط بین دهگان و یکان می‌آید و نه پیش از اسم (twenty-five books ✓)."
              : "الگوی «عدد ۲+ + صفت + اسم جمع قابل‌شمارش» بیاورید؛ مثلاً four interesting books."),
      makeCheck("g11-1-3-adverb-order", "ترتیب قیدهای «حالت + مکان + زمان» (با پذیرش قید زمان در ابتدا یا انتها)", validOrder,
        "ترتیب قید حالت، قید مکان و قید زمان کاملاً مطابق ساختار انگلیسی است.",
        hasAllThree ? "ترتیب قیدها را اصلاح کنید: قید حالت پیش از قید مکان می‌آید و قید زمان در انتها یا ابتدای جمله قرار می‌گیرد (happily at the park right now)."
          : "هر سه قید حالت (مثل happily/carefully)، مکان (مثل at the bookstore/in the library) و زمان (مثل last week/yesterday) را با ترتیب درست بیاورید."),
      makeCheck("g11-1-3-clean-sentence", "جملهٔ کامل انگلیسی (حداقل ۶ واژه) و نبود نفی مضاعف با قیدهای منفی‌ساز",
        words.length >= 6 && !hasDoubleNeg,
        "جمله کامل، شفاف و عاری از نفی مضاعف است.",
        hasDoubleNeg ? "قیدهای rarely / seldom / hardly / never خودشان جمله را منفی می‌کنند؛ don't / not را حذف کنید."
          : "جملهٔ کامل‌تری (حداقل ۶ واژه) شامل عدد + صفت + اسم جمع و قیدهای حالت، مکان و زمان بنویسید."),
    ];
  } else {
    const hasHowMuchTrap = HOW_MUCH_UNIT_TRAP_RE.test(lower);
    const hasSingularUnit = SINGULAR_UNIT_TRAP_RE.test(lower);
    const hasPluralUncount = PLURAL_UNCOUNT_TRAP_RE.test(lower);
    const validMeasureUnit = HOW_MANY_MEASURE_RE.test(lower) && !hasHowMuchTrap && !hasSingularUnit && !hasPluralUncount;

    checks = [
      makeCheck("g11-1-3-how-many-unit", "ساختار How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش", validMeasureUnit,
        "سؤال به‌درستی با How many پیش از واحد شمارش جمع + of + اسم غیرقابل‌شمارش آغاز شده است.",
        hasHowMuchTrap ? "چون بلافاصله پس از جای‌خالی واحد شمارش جمع (cups / bottles) آمده، باید از How many استفاده کنید نه How much."
          : hasSingularUnit ? "بعد از How many واحد شمارش حتماً باید جمع باشد (How many cups of coffee ✓، نه cup ✗)."
            : hasPluralUncount ? "اسم غیرقابل‌شمارش پس از of جمع بسته نمی‌شود (cups of coffee ✓، نه coffees ✗)."
              : "سؤال را با How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش شروع کنید؛ مثلاً How many cups of coffee do you drink for breakfast?"),
      makeCheck("g11-1-3-question-verb", "ساختار سؤالی انگلیسی (فعل کمکی do / does / did / can / ... پس از گروه اسمی)", QUESTION_VERB_RE.test(lower),
        "فعل کمکی پرسشی به‌درستی پس از گروه اسمی قرار گرفته است.",
        "پس از گروه اسمی، فعل کمکی سؤالی و فاعل بیاورید (مثلاً ... do you drink / did you buy)."),
      makeCheck("g11-1-3-question-complete", "کامل بودن جملهٔ پرسشی (حداقل ۶ واژه)", words.length >= 6,
        "سؤال کامل و روشنی با ساختار واحد شمارش ساخته شده است.",
        "جملهٔ پرسشی کامل‌تری (حداقل ۶ واژه) بنویسید."),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
