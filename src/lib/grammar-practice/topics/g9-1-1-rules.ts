/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-1-1] (درس ۱ پایه نهم، صفحات ۱۶ و ۱۷ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_1_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-1-1-persian-word-order-time-before-place",
    titleFa: "آوردن قید زمان پیش از مکان یا مفعول پیش از فعل به تقلید از فارسی",
    signalFa: "قرار دادن قید زمان پیش از مکان (every day in the park) یا مفعول پیش از فعل (English study).",
    pattern:
      /\b(?:every\s+(?:day|night|morning)|today|tonight|now)\s+(?:in\s+the\s+(?:city|park|yard|library|class)|at\s+(?:school|home))|\b(?:i|he|she|we|they)\s+(?:every\s+\w+\s+)?(?:english|homework|her\s+homework)\s+(?:study|studies|write|writes)\b/i,
    hints: {
      hint1Fa: "در جملهٔ انگلیسی جایگاه فعل، مفعول و سه قید پایان جمله (حالت، مکان، زمان) چگونه است؟",
      hint2Fa: "ابتدا فاعل و فعل و مفعول را بگذارید؛ سپس قیدها را دقیقاً به ترتیب حالت -> مکان -> زمان بچینید (in the park قبل از every day).",
      finalAnswerFa: "نمونهٔ درست: I study English every night. / He drives carefully in the city every morning.",
      ruleSummaryFa: "ترتیب استاندارد جملهٔ انگلیسی: Subject + Aux + Verb + Object + Manner + Place + Time.",
    },
  },
  {
    code: "g9-1-1-he-she-for-unknown-animal",
    titleFa: "به‌کاربردن He یا She برای حیوان با جنسیت نامشخص به جای It",
    signalFa: "انتخاب ضمیر He یا She پس از اسم حیوانی که جنسیتش مشخص نیست (There's a dog in the yard. He...).",
    pattern: /\b(?:a|the)\s+(?:dog|cat|bird|horse|tiger)\b[^.?!]*[.?!]?\s*(?:he|she)\b|^(?:he|she)$/i,
    hints: {
      hint1Fa: "آیا در جمله جنسیت این حیوان مشخص شده است؟ در درس ۱ کتاب پایه نهم برای چنین حیوانی چه ضمیری آمده است؟",
      hint2Fa: "برای اشیا، غیرجانداران و حیواناتی که جنسیتشان مشخص نیست، ضمیر فاعلی It را انتخاب کنید.",
      finalAnswerFa: "نمونهٔ درست: There's a dog in the yard. It is very big.",
      ruleSummaryFa: "کاربردهای ضمیر It: اشیا و غیرجانداران، حیوانات با جنسیت نامشخص، آب‌وهوا، دما و زمان.",
    },
  },
  {
    code: "g9-1-1-singular-pronoun-for-compound-subject",
    titleFa: "انتخاب ضمیر مفرد (He/She/Me) به جای They یا We برای فاعل مرکب",
    signalFa: "ندیدن ترکیب دو نام با and (Reza and Mahdi -> He یا Ali and I -> He/Me).",
    pattern: /\b(?:reza\s+and\s+mahdi|sara\s+and\s+maryam|ali\s+and\s+i)\b[^.?!]*\b(?:he|she|me|him)\b/i,
    hints: {
      hint1Fa: "به تعداد افراد در فاعل جمله دقت کنید؛ آیا فاعل یک نفر است یا دو نفر با کلمهٔ ربط and؟",
      hint2Fa: "دو یا چند شخص غایب (مثل Reza and Mahdi) معادل They و ترکیب دیگری به همراه I معادل We است.",
      finalAnswerFa: "نمونهٔ درست: Reza and Mahdi are wealthy. They work for a famous company. / Ali and I -> We.",
      ruleSummaryFa: "فاعل مرکب غایب = They | فاعل مرکب شامل گوینده (... and I) = We.",
    },
  },
  {
    code: "g9-1-1-wrong-auxiliary-question-or-negative",
    titleFa: "غلط در جایگاه فعل کمکی هنگام سؤالی یا منفی کردن جمله",
    signalFa: "جابه‌جا نکردن فاعل و فعل کمکی در سؤال یا آوردن not پیش از فعل کمکی یا افزودن do در کنار be/can.",
    pattern: /\bnot\s+(?:am|is|are|was|were|can|will|should)\b|\b(?:do|does|did)\s+(?:you|they|he|she|we)\s+(?:are|is|can|will|should)\b/i,
    hints: {
      hint1Fa: "در جمله‌ای که فعل کمکی دارد (مثل am/is/are/can/will)، جایگاه فاعل و فعل کمکی در جملهٔ سؤالی چگونه تغییر می‌کند؟",
      hint2Fa: "فعل کمکی را به ابتدای جمله پیش از فاعل بیاورید و برای منفی کردن، not را دقیقاً بعد از فعل کمکی قرار دهید.",
      finalAnswerFa: "نمونهٔ درست: Are you going to the cinema tonight? / Can he speak English well?",
      ruleSummaryFa: "منفی با فعل کمکی: Aux + not | سؤالی با فعل کمکی: Aux + Subject + Main Verb ... ?",
    },
  },
];

export const G9_1_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: فرمول ۷جزئی ترتیب جمله، کاربردهای It و نقش افعال کمکی",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. الگوی ۷جزئی جملهٔ خبری و ترتیب قیدهای پایان جمله (حالت -> مکان -> زمان)",
      choiceEn: "Subject + (Aux) + Main Verb + Object + Manner + Place + Time",
      cuesFa: "برخلاف فارسی، در انگلیسی مفعول پس از فعل است و ترتیب سه قید پایانی همیشه حالت + مکان + زمان است",
      exampleEn: "He drives carefully in the city every morning. | I study English every night.",
    },
    {
      conditionFa: "۲. ضمایر فاعلی، فاعل مرکب (They / We) و کاربرد چهارگانهٔ It",
      choiceEn: "Alex -> He | Sara -> She | Reza and Mahdi -> They | Ali and I -> We | a dog / weather / time -> It",
      cuesFa: "برای حیوان با جنسیت نامشخص، غیرجاندار، آب‌وهوا، دما و ساعت از ضمیر فاعلی It استفاده می‌کنیم",
      exampleEn: "There's a dog in the yard. It is very big. | It is 8 o'clock. | It is cold today.",
    },
    {
      conditionFa: "۳. منفی و سؤالی‌سازی با افعال کمکی (am/is/are/can/will/do/have...)",
      choiceEn: "Negative: Aux + not | Question: Aux + Subject + Main Verb ... ?",
      cuesFa: "در جمله‌ای که فعل کمکی دارد، برای منفی فقط not بعد از فعل کمکی می‌آید و برای سؤال جای فاعل و فعل کمکی عوض می‌شود",
      exampleEn: "Are you going to the cinema tonight? | Can she speak English well?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ترتیب انگلیسی: فعل + مفعول + حالت + مکان + زمان",
      leftFormulaEn: "She writes her homework carefully at school every morning.",
      rightTitleFa: "چیدمان غلط فارسی (زمان پیش از مکان یا فعل در پایان)",
      rightFormulaEn: "NOT She every morning at school carefully writes.",
      noteFa: "مفعول همیشه بلافاصله بعد از فعل اصلی و ترتیب قیدها همواره M -> P -> T است.",
    },
    {
      leftTitleFa: "ضمیر It برای حیوان نامشخص و زمان/آب‌وهوا",
      leftFormulaEn: "There's a dog in the yard. It is very big.",
      rightTitleFa: "استفاده از He/She یا خطای ضمیر مفرد برای فاعل جمع",
      rightFormulaEn: "NOT He is very big. | NOT Reza and Mahdi ... He works.",
      noteFa: "حیوان با جنسیت نامشخص با It و دو شخص غایب (Reza and Mahdi) با They ارجاع داده می‌شوند.",
    },
    {
      leftTitleFa: "سؤال و منفی با خود فعل کمکی",
      leftFormulaEn: "Are you going? / We are not going.",
      rightTitleFa: "افزودن do به فعل کمکی یا جابه‌جا نکردن فاعل",
      rightFormulaEn: "NOT Do you are going? / NOT You are going?",
      noteFa: "در حضور am/is/are/was/were/can/will هرگز از do اضافه استفاده نکنید.",
    },
  ],
  reinforcementItemIds: ["g9-1-1-ref-1", "g9-1-1-ref-2"],
};
