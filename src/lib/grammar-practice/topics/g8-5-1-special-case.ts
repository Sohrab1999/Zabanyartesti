/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-5-1] (صفحات ۴۸ و ۴۹ کتاب):
 * کاربرد غیرفعلی like در What's ... like? + حفظ there در پاسخ کوتاه + تلفظ بی‌واک th (/θ/).
 */

import type { SpecialCaseModule } from "../types";

export const G8_5_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-5-1-sc-like-there-and-voiceless-th",
  titleFa: "مورد ویژه: کاربرد غیرفعلی like، حفظ there در پاسخ کوتاه و تلفظ /θ/",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۵، صفحات ۴۸ و ۴۹: توصیف شهر، وجود امکانات و تلفظ th)",
  generalRuleFa:
    "در زبان انگلیسی، کلمهٔ like معمولاً فعل «دوست داشتن» است (I like ...)؛ در پاسخ‌های کوتاه معمولاً ضمیر it یا they می‌آید؛ و ترکیب th گاهی صدای /ð/ (مثل this و brother) دارد.",
  specialConditionFa:
    "شرط ویژهٔ درس ۵: (۱) در ساختار What's [city] like? کلمهٔ like به معنی «چگونه» است و در پاسخ تکرار نمی‌شود؛ (۲) در پاسخ کوتاه Is/Are there...? همیشه there حفظ می‌شود (Yes, there is/are.)؛ (۳) در واژگان north, south, three, thanks, bathroom, toothache, Thursday, math ترکیب th صدای بی‌واک /θ/ («ث») دارد.",
  generalLabelFa: "کاربرد عمومی (فعل like، ضمیر it/they و صدای /ð/):",
  specialLabelFa: "الگوی ویژهٔ درس ۵ (What's ... like?، حفظ there و صدای /θ/):",
  comparisons: [
    {
      generalEn: "I like Tabriz. / Yes, it is.",
      specialEn: "What's Tabriz like? — It's big and old. / Yes, there is.",
      noteFa: "در کتاب، پاسخ What's Tabriz like? با It's big and old. (بدون like) و پاسخ Is there a stadium? با Yes, there is. (با حفظ there) آمده است.",
      origin: "textbook",
    },
    {
      generalEn: "this / brother / weather (th = /ð/)",
      specialEn: "north / south / three / math (th = /θ/)",
      noteFa: "در فهرست تلفظ درس ۵ (north, south, three, thanks, bathroom, toothache, Thursday, math)، ترکیب th صدای بی‌واک «ث» (/θ/) دارد.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-5-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: What's Tabriz like? — B: ___",
    promptFa: "مطابق مثال صفحهٔ ۴۸ کتاب، کدام پاسخ به سؤال «What's Tabriz like?» دقیق و بدون خطا است؟",
    cueHighlight: "دقت کنید: like به معنی «دوست داشتن» نیست و در پاسخ هم تکرار نمی‌شود",
    options: [
      "It's big and old.",
      "It's like big and old.",
      "I like Tabriz.",
      "Yes, it is.",
    ],
    acceptedAnswers: ["It's big and old."],
    optionErrorMap: {
      1: "g8-5-1-repeating-like-in-answer",
      2: "g8-5-1-repeating-like-in-answer",
      3: "g8-5-1-it-instead-of-there-in-short-answer",
    },
    correctReasonFa: "در پاسخ به What's Tabriz like? مستقیم صفت‌های شهر را پس از It's می‌آوریم و like را تکرار نمی‌کنیم.",
    fullSentenceEn: "It's big and old.",
  },
  focusedHintFa:
    "یادآوری: (۱) در پاسخ به What's ... like? کلمهٔ like را تکرار نکنید؛ (۲) در پاسخ کوتاه به Is/Are there همیشه there را نگه دارید.",
  consolidationItems: [
    {
      id: "g8-5-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "A: Is there a stadium? — B: ___",
      promptFa: "تثبیت ۱ (حفظ there در پاسخ کوتاه): پاسخ مثبت استاندارد به «Is there a stadium?» کدام است؟",
      cueHighlight: "سؤال با Is there آغاز شده است؛ فاعل صوری there را حفظ کنید",
      options: ["Yes, there is.", "Yes, it is.", "Yes, there are.", "Yes, they are."],
      acceptedAnswers: ["Yes, there is."],
      optionErrorMap: {
        1: "g8-5-1-it-instead-of-there-in-short-answer",
        2: "g8-5-1-is-there-with-plural-or-any",
        3: "g8-5-1-it-instead-of-there-in-short-answer",
      },
      correctReasonFa: "پاسخ کوتاه مفرد به Is there a stadium? به‌صورت Yes, there is. ساخته می‌شود.",
      fullSentenceEn: "Yes, there is.",
    },
    {
      id: "g8-5-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ there an airport here? — No, there isn't.",
      promptFa: "تثبیت ۲ (بافت تازه با an airport): جای‌خالی آغاز پرسش را با فعل درست کامل کنید:",
      cueHighlight: "اسم بعد از جای‌خالی مفرد است (an airport) و در پاسخ کوتاه هم there isn't آمده است",
      acceptedAnswers: ["Is", "is"],
      itemErrorRules: [
        { errorCode: "g8-5-1-is-there-with-plural-or-any", exactWrong: ["Are", "are"], pattern: /^are$/i },
      ],
      correctReasonFa: "چون an airport مفرد است، سؤال را با Is آغاز می‌کنیم: Is there an airport here? — No, there isn't.",
      fullSentenceEn: "Is there an airport here? — No, there isn't.",
    },
  ],
};
