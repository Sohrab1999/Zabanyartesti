/**
 * ۵ تمرین اصلی نخست (`q1..q5`) برای مبحث [g12-1-3] (`grade-12:g12-1-3`):
 * پوشش تقابل `make/do`، تقابل `heavy/strong`، افعال اختصاصی `take/pay` و هر ۲ تست رسمی درس ۱ (`L25` و `L23`).
 */

import type { PracticeItem } from "../types";

export const G12_1_3_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-3-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Don't worry if you ________ a mistake; just ________ attention to the rule.",
    promptFa: "گزینهٔ دارای هر دو هم‌آیندی درستِ «اشتباه کردن» و «توجه کردن به» را انتخاب کنید:",
    cueHighlight: "اشتباه کردن ← make a mistake | توجه کردن به ← pay attention to",
    options: ["make / pay", "do / pay", "make / give", "do / give"],
    acceptedAnswers: ["make / pay"],
    optionErrorMap: {
      1: "g12-1-3-make-do-swap",
      2: "g12-1-3-literal-persian-verb",
      3: "g12-1-3-make-do-swap",
    },
    correctReasonFa: "در جدول کتاب (خطوط ۸۱۸ و ۸۲۵) اشتباه کردن «make a mistake» (نه do) و توجه کردن «pay attention to» (نه give) است.",
    fullSentenceEn: "Don't worry if you make a mistake; just pay attention to the rule.",
  },
  {
    id: "g12-1-3-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Because of the ________ rain and ________ wind, we stayed indoors all afternoon.",
    promptFa: "صفات هم‌آیند درست برای «باران شدید» و «باد شدید» را انتخاب کنید:",
    cueHighlight: "باران/برف شدید ← heavy rain/snow | باد شدید ← strong wind",
    options: ["heavy / strong", "strong / heavy", "strong / strong", "fast / heavy"],
    acceptedAnswers: ["heavy / strong"],
    optionErrorMap: {
      1: "g12-1-3-intensifier-swap",
      2: "g12-1-3-intensifier-swap",
      3: "g12-1-3-intensifier-swap",
    },
    correctReasonFa: "طبق ردیف‌های ۸۲۹ و ۸۴۳ منبع، برای باران و برف از صفت «heavy» و برای باد از صفت «strong» استفاده می‌شود.",
    fullSentenceEn: "Because of the heavy rain and strong wind, we stayed indoors all afternoon.",
  },
  {
    id: "g12-1-3-q3",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Tourists love to ___ photos of historic bridges in Isfahan.",
    promptFa: "فعل اختصاصی هم‌آیند با «photos» (عکس گرفتن — ردیف ۸۴۱ جدول کتاب) را بنویسید:",
    cueHighlight: "عکس گرفتن ← take photos (از ترجمهٔ تحت‌اللفظی get پرهیز کن)",
    acceptedAnswers: ["take"],
    itemErrorRules: [
      { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["get", "give", "catch", "pick"], pattern: /^(?:get|give|catch|pick)$/i },
      { errorCode: "g12-1-3-make-do-swap", exactWrong: ["do", "make"], pattern: /^(?:do|make)$/i },
    ],
    correctReasonFa: "فعل اختصاصی عکس گرفتن در انگلیسی «take photos» (و نه get photos) است.",
    fullSentenceEn: "Tourists love to take photos of historic bridges in Isfahan.",
  },
  {
    id: "g12-1-3-q4",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Jane suddenly ________ tears thinking about leaving this place and all of her friends for 3 years.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (تطابق دقیق با ردیف ۸۱۰ جدول هم‌آیندی‌ها):",
    cueHighlight: "به گریه افتادن ← burst into tears",
    options: ["look for", "care for", "take care of", "burst into"],
    acceptedAnswers: ["burst into"],
    optionErrorMap: {
      0: "g12-1-3-literal-persian-verb",
      1: "g12-1-3-literal-persian-verb",
      2: "g12-1-3-literal-persian-verb",
    },
    correctReasonFa: "تست رسمی خط ۲۵ بانک سؤال درس ۱ و ردیف ۸۱۰ جدول منبع: عبارت ثابت «burst into tears» به معنای «ناگهان به گریه افتادن» است.",
    fullSentenceEn: "Jane suddenly burst into tears thinking about leaving this place and all of her friends for 3 years.",
  },
  {
    id: "g12-1-3-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "We will ________ no efforts to find out who did this.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (پیوند مستقیم با هم‌آیندی اصطلاحی ردیف ۸۴۶ جدول کتاب):",
    cueHighlight: "از هیچ تلاشی دریغ نکردن ← spare no efforts / spare no pain (pains)",
    options: ["forgive", "spare", "confirm", "dedicate"],
    acceptedAnswers: ["spare"],
    optionErrorMap: {
      0: "g12-1-3-literal-persian-verb",
      2: "g12-1-3-literal-persian-verb",
      3: "g12-1-3-literal-persian-verb",
    },
    correctReasonFa: "تست رسمی خط ۲۳ بانک سؤال درس ۱ در پیوند با ردیف ۸۴۶ منبع: فعل ثابت «spare» در ترکیب «spare no efforts / spare no pain(s)» به معنای «از هیچ تلاشی دریغ نکردن» است.",
    fullSentenceEn: "We will spare no efforts to find out who did this.",
  },
];
