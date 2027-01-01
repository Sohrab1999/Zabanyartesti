/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-0-2]` — حروف ترکیبی (پایه هفتم، درس ۰).
 * محور کاربردی مبتنی بر متن منبع: دو صدای متفاوت برای حرف c و ترکیب gh.
 */

import type { SpecialCaseModule } from "../types";

export const G7_0_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-0-2-sc-c-gh-dual-sounds",
  titleFa: "مورد ویژه: دو صدای متفاوت برای حرف c و ترکیب gh",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — صفحات ۳۵ تا ۳۷، جدول حروف ترکیبی و نکتهٔ دو آوای حرف c)",
  generalRuleFa:
    "هر حرف یا ترکیب حروف معمولاً یک صدای مشخص و ثابت دارد؛ مثلاً sh همیشه صدای «ش» (shine) و ph صدای «ف» (photo) می‌سازد.",
  specialConditionFa:
    "حرف c بسته به بافت واژه هم صدای «ک» و هم صدای «س» می‌دهد؛ همچنین ترکیب gh در ابتدای واژه و پس از حروف صدادار دو رفتار متفاوت دارد (ghost در برابر tough).",
  generalLabelFa: "بافت اول (صدای ک / گ در ابتدا):",
  specialLabelFa: "بافت دوم (صدای س / ف پس از صدادار):",
  comparisons: [
    {
      generalEn: "cup / cab",
      specialEn: "ceremony",
      noteFa: "طبق نکتهٔ کتاب، حرف c در «cup» (کاپ) و «cab» (کَب) صدای «ک» می‌دهد، اما در «ceremony» (سِرِمُنی) صدای «س» دارد.",
      origin: "textbook",
    },
    {
      generalEn: "ghost",
      specialEn: "tough",
      noteFa: "ترکیب gh در ابتدای «ghost» (گُوست) و در پایان «tough» (تاف — پس از حروف صدادار با صدای «ف») دو صدای متفاوت می‌سازد.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-0-2-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "In which textbook word does the letter 'c' sound like /s/ (س)?",
    promptFa: "در کدام‌یک از واژه‌های منبع، حرف c صدای «س» می‌دهد؟",
    cueHighlight: "مقایسهٔ خوانش کتاب: cup (کاپ)، cab (کَب) در برابر ceremony (سِرِمُنی)",
    options: ["cup", "cab", "ceremony"],
    acceptedAnswers: ["ceremony"],
    optionErrorMap: { 0: "g7-0-2-c-single-sound", 1: "g7-0-2-c-single-sound" },
    correctReasonFa: "در واژهٔ «ceremony» (سِرِمُنی — جشن/مراسم) حرف c صدای «س» می‌دهد، اما در cup و cab صدای «ک» دارد.",
    fullSentenceEn: "ceremony -> /s/ (سِرِمُنی), cup / cab -> /k/ (کاپ / کَب)",
  },
  focusedHintFa:
    "به خوانش فارسی ثبت‌شده در کتاب دقت کن: cup (کاپ) و cab (کَب) با صدای «ک» خوانده می‌شوند، اما ceremony (سِرِمُنی) با صدای «س» آغاز می‌شود.",
  consolidationItems: [
    {
      id: "g7-0-2-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Which textbook pair contains the /f/ (ف) sound in BOTH words?",
      promptFa: "کدام جفت واژهٔ منبع در هر دو کلمه صدای «ف» دارند؟",
      cueHighlight: "صدای «ف» در photo (ph) و در tough (gh پس از صدادار) شنیده می‌شود",
      options: ["ghost / tough", "photo / ghost", "photo / tough", "ghost / shine"],
      acceptedAnswers: ["photo / tough"],
      optionErrorMap: { 0: "g7-0-2-gh-position-missed", 1: "g7-0-2-gh-position-missed", 3: "g7-0-2-gh-position-missed" },
      correctReasonFa: "هم «photo» (فوتو با ترکیب ph) و هم «tough» (تاف با ترکیب gh پس از صدادار) صدای «ف» دارند، ولی «ghost» (گُوست) صدای «ف» ندارد.",
      fullSentenceEn: "photo (فوتو) and tough (تاف) both have the /f/ sound.",
    },
    {
      id: "g7-0-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Complete the 2-letter combination for /f/ after vowels: tou__ (دشوار)",
      promptFa: "ترکیب دوحرفی انتهای واژهٔ منبع «tou__» (تاف — دشوار) را بنویسید:",
      cueHighlight: "در جدول کتاب، ترکیب gh پس از حروف صدادار در tough صدای «ف» می‌دهد",
      acceptedAnswers: ["gh"],
      itemErrorRules: [
        { errorCode: "g7-0-2-gh-position-missed", exactWrong: ["f", "ff"], pattern: /^ff?$/i },
        { errorCode: "g7-0-2-ph-as-p-h", exactWrong: ["ph", "p", "p h"], pattern: /^(?:ph|p|p\s+h)$/i },
      ],
      correctReasonFa: "در واژهٔ «tough» (تاف)، دو حرف gh پس از حروف صدادار صدای «ف» می‌سازند.",
      fullSentenceEn: "tough (تاف — دشوار)",
    },
  ],
};
