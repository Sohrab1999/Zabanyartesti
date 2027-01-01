/**
 * فهرست ۵ کد خطای اختصاصی مبحث [l3-g2] (`vision-one:l3-g2`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای با جدول ۸ ضمیر استاندارد و فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L3_G2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l3g2-nonstandard-form",
    titleFa: "کاربرد صورت غیراستاندارد ضمیر انعکاسی (hisself / theirselves / ourself)",
    signalFa: "نوشتن صورت‌های جعلی مانند hisself، theirselves، ourself، meself، himselfs، herselfs، myselves یا themself",
    pattern: /\b(?:hisself|theirselves|ourself|meself|herselfs|himselfs|myselves|themself)\b/i,
    hints: {
      hint1Fa: "این شکل در انگلیسی استاندارد وجود ندارد؛ به جدول ۸ ضمیر انعکاسی دقت کنید.",
      hint2Fa: "برای he از him- (himself)، برای they از them- (themselves) و برای جمع همیشه از پسوند -selves (ourselves / yourselves / themselves) استفاده کنید.",
      finalAnswerFa: "صورت‌های استاندارد جدول ۸ ضمیر: myself، yourself، himself، herself، itself، ourselves، yourselves، themselves.",
      ruleSummaryFa: "هرگز hisself / theirselves / ourself / meself ننویسید ← himself / themselves / ourselves / myself.",
    },
  },
  {
    code: "l3g2-subject-pronoun-mismatch",
    titleFa: "عدم تطابق ضمیر انعکاسی با کل فاعل (فاعل مرکب یا ملکی)",
    signalFa: "نگاه کردن به فقط بخشی از فاعل مرکب (Maryam and I → myself) یا اسم اول مالکیت (Pari's father → herself)",
    hints: {
      hint1Fa: "ابتدا «کل فاعل جمله» را به یک ضمیر فاعلی ساده (he / she / we / you / they) تبدیل کنید.",
      hint2Fa: "Pari's father (پدرِ پری) = he ← himself، Maryam and I = we ← ourselves، و Sara and Mina = they ← themselves.",
      finalAnswerFa: "ضمیر انعکاسی باید با هستهٔ کل فاعل مطابقت کند: Maryam and I → ourselves، Pari's father → himself، Let's → ourselves.",
      ruleSummaryFa: "کل فاعل را به ضمیر ساده برگردانید: Pari's father = he (himself) | Maryam and I = we (ourselves).",
    },
  },
  {
    code: "l3g2-singular-vs-plural-you",
    titleFa: "خلط میان yourself (مفرد) و yourselves (جمع)",
    signalFa: "انتخاب yourself برای مخاطب جمع (Boys / you and your classmates) یا انتخاب yourselves برای یک نفر",
    hints: {
      hint1Fa: "مخاطب این جمله یک نفر است یا بیش از یک نفر؟",
      hint2Fa: "برای خطاب به یک نفر از yourself (-self) و برای چند نفر (Boys / you and your classmates) از yourselves (-selves) استفاده کنید.",
      finalAnswerFa: "مخاطب مفرد ← yourself | مخاطب جمع (you and your classmates / Boys) ← yourselves.",
      ruleSummaryFa: "یک مخاطب ← yourself | دو نفر یا بیشتر ← yourselves.",
    },
  },
  {
    code: "l3g2-reflexive-after-place-prep",
    titleFa: "آوردن ضمیر انعکاسی پس از حرف اضافهٔ مکان (among / behind / beside / near)",
    signalFa: "نوشتن behind himself، beside herself یا among themselves پس از حروف اضافهٔ مکان",
    hints: {
      hint1Fa: "طبق نکتهٔ ۵ منبع، پس از حروف اضافهٔ مکان (among، behind، beside، near) چه نوع ضمیری می‌آید؟",
      hint2Fa: "بعد از حروف اضافهٔ مکان از «ضمیر مفعولی» (him / her / them) استفاده کنید نه ضمیر انعکاسی.",
      finalAnswerFa: "پس از حروف اضافهٔ مکان ضمیر مفعولی می‌آید: They divided the money among them. / He saw a shadow behind him. / She put the bag beside her.",
      ruleSummaryFa: "حرف اضافهٔ مکان (among / behind / beside / near) + ضمیر مفعولی (him / her / them).",
    },
  },
  {
    code: "l3g2-reflexive-vs-each-other",
    titleFa: "خلط «خودشان» (themselves) با عمل متقابل «همدیگر» (each other)",
    signalFa: "انتخاب themselves برای عمل متقابل بین دو نفر یا انتخاب each other برای عمل بازگشتی به خود",
    hints: {
      hint1Fa: "آیا هر نفر کار را روی «خودش» انجام داده یا دو طرف روی «همدیگر» انجام داده‌اند؟",
      hint2Fa: "برای معنای متقابل «همدیگر» از each other / one another و برای بازگشت عمل به خود فرد از themselves استفاده کنید.",
      finalAnswerFa: "عمل متقابل: Ali and Reza help each other. | عمل بازگشتی به خود: They looked at themselves in the mirror.",
      ruleSummaryFa: "«همدیگر» (عمل متقابل) ← each other / one another | «خودشان» ← themselves.",
    },
  },
];

export const V1_L3_G2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نقشهٔ ۳شاخه‌ای انتخاب ضمیر انعکاسی و جدول ۸ ضمیر استاندارد",
  decisionBranches: [
    {
      conditionFa: "۱. فاعل مرکب یا ملکی (ابتدا به ضمیر ساده تبدیل کن)",
      choiceEn: "Pari's father (= he) -> himself | Maryam and I (= we) -> ourselves",
      cuesFa: "هستهٔ کل فاعل مهم است، نه اسم اول مالکیت یا فقط کلمهٔ I",
      exampleEn: "Maryam and I washed all the dishes ourselves.",
    },
    {
      conditionFa: "۲. جمله با Let's یا خطاب مفرد / جمع",
      choiceEn: "Let's -> ourselves | 1 person -> yourself | 2+ -> yourselves",
      cuesFa: "Let's (= Let us) همیشه جمع است؛ مخاطب جمع (Boys / you and your classmates)",
      exampleEn: "Let's clean all the building ourselves.",
    },
    {
      conditionFa: "۳. حرف اضافهٔ مکان در برابر عمل متقابل",
      choiceEn: "behind / beside / among + him/her/them | mutual -> each other",
      cuesFa: "پس از حرف اضافهٔ مکان ضمیر مفعولی می‌آید و برای «همدیگر» از each other استفاده می‌شود",
      exampleEn: "They divided the money among them.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "۵ ضمیر مفرد استاندارد (-self)",
      leftFormulaEn: "myself / yourself / himself / herself / itself",
      rightTitleFa: "۳ ضمیر جمع استاندارد (-selves) و صورت‌های ممنوع",
      rightFormulaEn: "ourselves / yourselves / themselves (NO hisself / theirselves / ourself)",
      noteFa: "صورت‌های hisself، theirselves، ourself و meself در انگلیسی استاندارد وجود ندارند.",
    },
    {
      leftTitleFa: "نقش انعکاسی (مفعول فعل — حذف‌ناشدنی)",
      leftFormulaEn: "I saw myself in the mirror.",
      rightTitleFa: "نقش تأکیدی (حذف‌پذیر) و by + ضمیر (به‌تنهایی)",
      rightFormulaEn: "They themselves cleaned the room. / She made it by herself.",
      noteFa: "ضمیر انعکاسی مفعول فعل است و قابل حذف نیست؛ اما ضمیر تأکیدی با حذف شدن ساختار جمله را خراب نمی‌کند.",
    },
    {
      leftTitleFa: "عمل بازگشتی به خود (انعکاسی)",
      leftFormulaEn: "They looked at themselves in the mirror.",
      rightTitleFa: "حرف اضافهٔ مکان (مفعولی) و عمل متقابل (همدیگر)",
      rightFormulaEn: "among them / behind him | Ali and Reza help each other.",
      noteFa: "پیش از انتخاب themselves بررسی کنید آیا حرف اضافهٔ مکان یا معنای متقابل «همدیگر» در جمله هست یا خیر.",
    },
  ],
  reinforcementItemIds: ["v1-l3-g2-ref-1", "v1-l3-g2-ref-2"],
};
