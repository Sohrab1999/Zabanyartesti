/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-11:g11-3-2` (صفات `-ed/-ing` و ۱۵ فعل ربطی).
 * پوشش ۳ محور: (۱) تقابل `-ing/-ed`، (۲) استثنای انسانِ اثرگذار با `-ing`، و (۳) ۱۵ فعل ربطی بدون قید `-ly`.
 */

import {
  detectAdverbAfterLinkingVerb,
  detectHumanWithIngAdjective,
  detectNonBeLinkingWithAdjective,
  detectThingWithEdAdjective,
  findEdIngMatches,
} from "./ed-ing-adjectives";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

const HUMAN_CUE_RE = /\b(i|he|she|we|they|brother|sister|mother|father|teacher|speaker|person|people|friend|student|man|woman|boy|girl|neighbor|neighbour|child|children|son|daughter|doctor|dr\.?|mr\.?|mrs\.?|ali|sara|reza|mina|bahram|hamid|raman|kate)\b/i;

function morphWarning(slips: readonly { readonly wrong: string; readonly expected: string }[]): string {
  const first = slips[0];
  return `نکتهٔ املایی در ساخت صفت: به‌جای «${first.wrong}» شکل درست «${first.expected}» را بنویسید (حذف e پایانی پیش از -ing یا تبدیل y به ied).`;
}

function checkContrast(sentence: string): RetrievalCheckItem[] {
  const m = findEdIngMatches(sentence);
  const badAdv = detectAdverbAfterLinkingVerb(sentence);
  const thingWithEd = detectThingWithEdAdjective(sentence);

  const ingOk = m.ingFound.length > 0 && m.spellingSlips.length === 0;
  const edOk = m.edFound.length > 0 && !thingWithEd;
  const formOk = m.hasLinkingVerb && !badAdv && !m.hasBrokenComparative && wordCount(sentence) >= 5;

  const ingMsg = m.spellingSlips.length > 0
    ? morphWarning(m.spellingSlips)
    : ingOk
      ? `صفت فاعیلی اثرگذار (${m.ingFound.join(", ")}) از جدول ۱۸ فعل منبع به‌درستی به کار رفته است.`
      : "یک صفت فاعیلی (-ing) از جدول ۱۸ فعل منبع (مثل exciting، amusing، interesting، confusing یا boring) برای عامل ایجاد حس به کار ببرید.";

  const edMsg = thingWithEd
    ? "صفت مفعولی (-ed) برای شیء یا رویداد بی‌جان نادرست است؛ برای اشیا از -ing و برای احساس انسان از -ed استفاده کنید."
    : edOk
      ? `صفت مفعولی اثرپذیر (${m.edFound.join(", ")}) برای بیان احساس به‌درستی به کار رفته است.`
      : "یک صفت مفعولی (-ed) از جدول ۱۸ فعل منبع (مثل excited، amused، bored، frightened یا confused) برای احساس انسان اضافه کنید.";

  const formMsg = badAdv
    ? `پس از فعل ربطی هرگز قید -ly («${badAdv}») به کار نمی‌رود؛ از صفت بدون -ly استفاده کنید.`
    : m.hasBrokenComparative
      ? "در تفضیلی صفات -ed/-ing فقط از «more + صفت» استفاده کنید (نه more + -er)."
      : !m.hasLinkingVerb
        ? "جمله باید فعل ربطی (مانند is / was / became / felt / got) داشته باشد تا صفت را به فاعل ربط دهد."
        : wordCount(sentence) < 5
          ? "یک جملهٔ کامل با حداقل ۵ واژه بنویسید (مثلاً The children are excited because the cartoon is exciting.)."
          : "ساختار جمله با فعل ربطی و بدون قید -ly یا خطای تفضیلی کاملاً درست است.";

  return [
    mk("g11-3-2-c-ing", "کاربرد صفت فاعیلی (-ing) از جدول ۱۸ فعل منبع با املای درست", ingOk, ingMsg),
    mk("g11-3-2-c-ed", "کاربرد صفت مفعولی (-ed) برای انسان و نبود -ed برای شیء بی‌جان", edOk, edMsg),
    mk("g11-3-2-c-form", "ساختار کامل با فعل ربطی و نبود قید -ly یا خطای تفضیلی", formOk, formMsg),
  ];
}

function checkHumanIng(sentence: string): RetrievalCheckItem[] {
  const m = findEdIngMatches(sentence);
  const badAdv = detectAdverbAfterLinkingVerb(sentence);
  const hasHuman = HUMAN_CUE_RE.test(sentence);
  const humanIng = detectHumanWithIngAdjective(sentence);

  const adjOk = humanIng && m.spellingSlips.length === 0;
  const formOk = m.hasLinkingVerb && !badAdv && !m.hasBrokenComparative && wordCount(sentence) >= 4;

  const adjMsg = m.spellingSlips.length > 0
    ? morphWarning(m.spellingSlips)
    : adjOk
      ? `استثنای کلیدی منبع رعایت شد: صفت فاعیلی (${m.ingFound.join(", ")}) برای توصیف انسانِ ایجادکنندهٔ حس کاملاً درست است.`
      : "برای توصیف انسانی که باعث ایجاد حس در دیگران می‌شود، از صفت -ing (مثل interesting person، boring speaker یا annoying neighbor) استفاده کنید.";

  const formMsg = badAdv
    ? `پس از فعل ربطی از قید «${badAdv}» استفاده نکنید؛ صفتِ بدون -ly صحیح است.`
    : m.hasBrokenComparative
      ? "شکل تفضیلی صفات -ing با «more» است (مثل more interesting) و پسوند -er نمی‌گیرد."
      : !m.hasLinkingVerb
        ? "فعل ربطی جمله (مانند is / was / seems) را فراموش نکنید."
        : wordCount(sentence) < 4
          ? "جملهٔ کامل با حداقل ۴ واژه بنویسید (مثلاً My brother is an interesting person.)."
          : "جمله از نظر فعل ربطی، املای صفت و نبود قید -ly کاملاً درست است.";

  return [
    mk("g11-3-2-h-subject", "حضور فاعل یا اسم انسانی در جمله", hasHuman,
      hasHuman ? "فاعل یا اسم انسانی در جمله به‌درستی شناسایی شد." : "در این جمله به یک انسان اشاره کنید (مثل My brother، Our teacher، He یا She)."),
    mk("g11-3-2-h-ing", "استثنای کلیدی منبع: توصیف انسانِ اثرگذار با صفت -ing", adjOk, adjMsg),
    mk("g11-3-2-h-form", "کامل بودن جمله با فعل ربطی و نبود قید -ly", formOk, formMsg),
  ];
}

function checkLinkingVerb(sentence: string): RetrievalCheckItem[] {
  const m = findEdIngMatches(sentence);
  const badAdv = detectAdverbAfterLinkingVerb(sentence);
  const nonBeLink = detectNonBeLinkingWithAdjective(sentence);
  const thingWithEd = detectThingWithEdAdjective(sentence);

  const hasVerb = nonBeLink !== null;
  const adjNoLy = nonBeLink !== null && !badAdv && !thingWithEd;
  const cleanForm = m.spellingSlips.length === 0 && !m.hasBrokenComparative && !badAdv && wordCount(sentence) >= 4;

  const verbMsg = hasVerb
    ? `فعل ربطی «${nonBeLink.verb}» از فهرست ۱۵ فعل ربطی صفحهٔ ۹۶ منبع به‌درستی به کار رفته است.`
    : badAdv
      ? `پس از فعل ربطی به‌جای قید «${badAdv}» باید صفت بیاورید (مثل seemed tired، became cold یا got amused).`
      : "یکی از افعال ربطی غیر از to be در صفحهٔ ۹۶ منبع (مثل seem، get، become، feel، look، sound، taste، remain یا stay) را همراه صفت به کار ببرید.";

  const adjMsg = badAdv
    ? `قانون طلایی صفحهٔ ۹۶ نقض شده است: پس از فعل ربطی قید «${badAdv}» ممنوع است و باید صفت بدون -ly بیاید.`
    : thingWithEd
      ? "برای شیء بی‌جان صفت -ed به کار نبرید؛ صفت -ing یا صفت توصیفی مناسب انتخاب کنید."
      : adjNoLy
        ? `آوردن صفت «${nonBeLink.adjective}» بدون قید -ly پس از فعل ربطی «${nonBeLink.verb}» کاملاً درست است.`
        : "بلافاصله پس از فعل ربطی یک صفت (مثل tired، amused، frightened، confused، cold یا calm) قرار دهید.";

  const cleanMsg = m.spellingSlips.length > 0
    ? morphWarning(m.spellingSlips)
    : m.hasBrokenComparative
      ? "ساختار تفضیلی غلط (more ...er) را اصلاح کنید."
      : badAdv
        ? `قید -ly («${badAdv}») را به صفت تبدیل کنید.`
        : wordCount(sentence) < 4
          ? "یک جملهٔ کامل با حداقل ۴ واژه بنویسید (مثلاً My mother seemed tired after work.)."
          : "جمله کامل است و از نظر املای صفت و قانون طلایی افعال ربطی هیچ خطایی ندارد.";

  return [
    mk("g11-3-2-l-verb", "کاربرد فعل ربطی از فهرست ۱۵ فعل منبع (غیر از to be)", hasVerb, verbMsg),
    mk("g11-3-2-l-adj-no-ly", "قانون طلایی: آوردن صفت پس از فعل ربطی و ممنوعیت قید -ly", adjNoLy, adjMsg),
    mk("g11-3-2-l-clean", "کامل بودن جمله و رعایت املای دقیق صفت", cleanForm, cleanMsg),
  ];
}

export function checkEdIngRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g11-3-2-ed-ing-contrast"
    ? checkContrast(sentence)
    : field.targetTense === "g11-3-2-human-ing"
      ? checkHumanIng(sentence)
      : checkLinkingVerb(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
