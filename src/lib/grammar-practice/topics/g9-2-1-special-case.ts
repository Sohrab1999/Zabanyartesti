/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-2-1] (صفحات ۴۱ تا ۴۴ کتاب پایه نهم):
 * دو قاعدهٔ املایی -ing (حذف e و تکرار CVC) + استثنای w/x/y و eat + کاربرد آیندهٔ برنامه‌ریزی‌شده (tonight) و تأکید با always.
 */

import type { SpecialCaseModule } from "../types";

export const G9_2_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-2-1-sc-ing-spelling-and-special-uses",
  titleFa: "مورد ویژه: املای -ing (CVC در برابر snow/eat) و کاربرد آینده/always",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۲، صفحات ۴۱ تا ۴۴: قواعد -ing و ۵ کاربرد حال استمراری)",
  generalRuleFa:
    "در قاعدهٔ عمومی، به انتهای فعل ساده ing می‌افزاییم و حال استمراری را برای کار در حال انجام در همین لحظه به کار می‌بریم.",
  specialConditionFa:
    "شرط ویژه: (۱) افعال مختوم به e آن را حذف می‌کنند (writing, typing, driving)؛ (۲) افعال کوتاه CVC حرف آخر را دو برابر می‌کنند (sitting, swimming, running) مگر آنکه دو صدادار داشته باشند (eating) یا به w, x, y ختم شوند (snowing, playing)؛ (۳) حال استمراری برای برنامهٔ قطعی آینده (tonight) و تأکید (always) نیز می‌آید.",
  generalLabelFa: "قاعدهٔ عمومی (افزودن سادهٔ ing و زمان اکنون):",
  specialLabelFa: "مورد ویژه (حذف e، تکرار CVC، استثنای w/x/y و آینده/always):",
  comparisons: [
    {
      generalEn: "eat -> eating / snow -> snowing / study -> studying",
      specialEn: "write -> writing / type -> typing / sit -> sitting / swim -> swimming",
      noteFa: "در eat دو صدادار (ea) داریم و snow به w ختم می‌شود پس تکرار ندارند؛ اما sit و swim تک‌صداداری CVC هستند.",
      origin: "textbook",
    },
    {
      generalEn: "It's raining at the moment.",
      specialEn: "I'm meeting my friends tonight.",
      noteFa: "هرچند tonight نشانهٔ آینده است، برای قرار قطعی و برنامه‌ریزی‌شده از حال استمراری استفاده می‌کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "Look at those dogs. They are chasing a rabbit.",
      specialEn: "Jack and Julia are always laughing.",
      noteFa: "برای بیان تأکید روی تکرار یک رفتار، می‌توانیم از always / constantly / forever در حال استمراری استفاده کنیم.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-2-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the only completely correct -ing sequence for: (type / sit / snow / swim / drive)",
    promptFa: "کدام گزینه املای درست -ing هر پنج فعل type، sit، snow، swim و drive را دارد؟",
    cueHighlight: "حذف e در type/drive | تکرار در sit/swim | بدون تکرار در snow",
    options: [
      "typing / sitting / snowing / swimming / driving",
      "typeing / siting / snowing / swiming / driveing",
      "typing / siting / snowwing / swiming / driving",
      "typing / sitting / snowwing / swimming / driving",
    ],
    acceptedAnswers: ["typing / sitting / snowing / swimming / driving"],
    optionErrorMap: {
      1: "g9-2-1-keeping-final-e-before-ing",
      2: "g9-2-1-not-doubling-cvc-consonant",
      3: "g9-2-1-not-doubling-cvc-consonant",
    },
    correctReasonFa: "type -> typing، sit -> sitting، snow -> snowing (پایان w تکرار نمی‌شود)، swim -> swimming، drive -> driving.",
    fullSentenceEn: "typing, sitting, snowing, swimming, driving.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: حذف e (writing/typing) | CVC (sitting/swimming) | حروف w,x,y و دوصداداری تکرار نمی‌شوند (snowing/eating) | قرار قطعی آینده (tonight) و تأکید (always).",
  consolidationItems: [
    {
      id: "g9-2-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Look! The boys ___ ___ (swim) in the river right now.",
      promptFa: "تثبیت ۱ (تکرار صامت در بافت تازه): جای‌خالی را با شکل درست حال استمراری swim پر کنید:",
      cueHighlight: "فاعل جمع (The boys) -> are | الگوی CVC (i+m) -> swimming",
      acceptedAnswers: ["are swimming"],
      itemErrorRules: [
        { errorCode: "g9-2-1-not-doubling-cvc-consonant", exactWrong: ["are swiming", "swiming"], pattern: /swiming/i },
      ],
      correctReasonFa: "با فاعل جمع از are و با الگوی CVC از swimming (با دو m) استفاده می‌کنیم.",
      fullSentenceEn: "Look! The boys are swimming in the river right now.",
    },
    {
      id: "g9-2-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She ___ ___ (drive) to Tehran tomorrow morning.",
      promptFa: "تثبیت ۲ (برنامهٔ قطعی آینده با حذف e): شکل درست حال استمراری drive را بنویسید:",
      cueHighlight: "برنامهٔ قطعی آینده | حذف e پایانی از drive",
      acceptedAnswers: ["is driving"],
      itemErrorRules: [
        { errorCode: "g9-2-1-keeping-final-e-before-ing", exactWrong: ["is driveing", "driveing"], pattern: /driveing/i },
      ],
      correctReasonFa: "برای برنامهٔ قطعی آینده حال استمراری می‌آوریم و e پایانی drive را حذف می‌کنیم: is driving.",
      fullSentenceEn: "She is driving to Tehran tomorrow morning.",
    },
  ],
};
