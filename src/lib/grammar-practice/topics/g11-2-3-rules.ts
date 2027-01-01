/**
 * ۵ کد خطای سند بالادستی مبحث [g11-2-3] (`grade-11:g11-2-3`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + جدول تقابلی ۴سطری با فرمول‌های ۱۰۰٪ خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_2_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-2-3-to-inf-after-prep",
    titleFa: "استفاده از to + V1 یا شکل سادهٔ فعل (V1) بلافاصله پس از حرف اضافه",
    signalFa: "الگوهای نادرست مانند interested in to read، Thanks for invite، by to raise یا without say",
    pattern: /\b(?:in|for|of|by|without|before|after|about|from|at|on)\s+(?:to\s+[a-z]+|invite|raise|read|say|swim|watch|go|make|hit|eat)\b/i,
    hints: {
      hint1Fa: "کلمهٔ درستِ قبل از جای‌خالی چه نقشی دارد؟ آیا یکی از ۲۴ حرف اضافهٔ کتاب (in, for, by, without, of, ...) است؟",
      hint2Fa: "در انگلیسی، هر فعلی که بلافاصله بعد از حرف اضافه بیاید بدون استثنا به شکل اسم مصدر (V-ing) درمی‌آید (و برای منفی کردن: not + V-ing).",
      finalAnswerFa: "نمونه‌های درست: by raising · Thanks for inviting · interested in reading · without saying goodbye.",
      ruleSummaryFa: "قانون مطلق پس از حرف اضافه: Preposition + V-ing (هرگز to + V1 یا V1 نیاورید).",
    },
  },
  {
    code: "g11-2-3-plural-verb-for-single",
    titleFa: "استفاده از فعل جمع برای یک اسم مصدر در نقش فاعل (به‌ویژه هنگام وجود مفعول جمع میانی)",
    signalFa: "جمله‌هایی مانند Reading books are...، Driving fast are... یا Watching cartoons relax...",
    pattern: /\b(?:[a-z]+ing)\b[^.?!]{0,45}\b(?:are|were|have|relax)\b/i,
    hints: {
      hint1Fa: "هستهٔ فاعل جمله اسم جمعِ میانی (مثل books / cartoons / smart phones) است یا خودِ عملِ اسم مصدر (Reading / Watching / using)؟",
      hint2Fa: "یک اسم مصدر به‌عنوان فاعل (حتی اگر مفعول جمع درون عبارت آن باشد) یک فعالیت واحد است و همیشه فعل مفرد (is / has / causes / relaxes) می‌گیرد.",
      finalAnswerFa: "نمونه‌های درست: Reading books is useful. · Driving fast is dangerous. · Watching cartoons relaxes me. · using ... has created.",
      ruleSummaryFa: "۱ اسم مصدر در نقش فاعل = همیشه فعل مفرد (تلهٔ اسم جمع میانی را نادیده بگیرید).",
    },
  },
  {
    code: "g11-2-3-singular-verb-for-two",
    titleFa: "استفاده از فعل مفرد برای دو اسم مصدر متصل با and در نقش فاعل",
    signalFa: "الگوهایی مانند Fishing and swimming is... یا Reading novels and writing stories takes...",
    pattern: /\b(?:swimming\s+is|takes|is\s+taking|has\s+taken)\b|\b[a-z]+ing\s+and\s+[a-z]+ing\s+(?:is|was|has)\b/i,
    hints: {
      hint1Fa: "چند فعالیتِ جداگانه با «and» در جایگاه فاعل به هم وصل شده‌اند؟",
      hint2Fa: "برخلاف یک اسم مصدر که فعل مفرد می‌گیرد، طبق نکتهٔ کنکوری صفحهٔ ۶۷، دو اسم مصدر متصل با and فاعل جمع می‌سازند و فعل جمع (are / take) می‌گیرند.",
      finalAnswerFa: "نمونه‌های درست: Fishing and swimming are my favorite hobbies. · Reading novels and writing stories take a lot of time.",
      ruleSummaryFa: "۲ اسم مصدر با and → فاعل جمع و فعل جمع (are / have / take).",
    },
  },
  {
    code: "g11-2-3-to-inf-after-gerund-verb",
    titleFa: "آوردن to + V1 یا V1 پس از افعال صرفاً اسم‌مصدرپذیر، go، NO یا فعل حسی",
    signalFa: "الگوهایی مانند enjoy to go، avoid to hit، miss to watch، NO TO FISH یا saw her to wash",
    pattern: /\b(?:to\s+(?:hit|watch|make|go|fish|swim|drive|wash)|NO\s+(?:FISH|TO\s+FISH|FISHED)|avoid\s+hit|enjoy\s+go|stop\s+to\s+make)\b/i,
    hints: {
      hint1Fa: "کلمهٔ پیش از جای‌خالی جزو کدام دسته است: ۲۷ فعل جدول صفحهٔ ۶۸ (enjoy, avoid, miss, imagine, mind, ...), فعل go، تابلوی NO یا فعل حسی؟",
      hint2Fa: "پس از افعال تک‌حالتهٔ اسم‌مصدرپذیر، پس از go برای سرگرمی‌ها و پس از NO در تابلوها فقط شکل V-ing درست است (و پس از فعل حسی، V1 بدون to یا V-ing می‌آید نه to + V1).",
      finalAnswerFa: "نمونه‌های درست: avoid hitting · missed watching · enjoy going · NO FISHING · saw my sister washing/wash.",
      ruleSummaryFa: "enjoy / avoid / miss / imagine / mind / go / NO → همیشه V-ing (هرگز to + V1 نیاورید).",
    },
  },
  {
    code: "g11-2-3-spelling-ing",
    titleFa: "خطای املایی در ساخت صورت -ing (حذف نکردن e خاموش یا تکرار نکردن بی‌صدای پایانی CVC)",
    signalFa: "املاهایی مانند inviteing، swiming، driveing، writeing، stoping، shoping یا siting",
    pattern: /\b(?:inviteing|swiming|driveing|writeing|stoping|shoping|siting|hiting|makeing|runing|smokeing|hikeing)\b/i,
    hints: {
      hint1Fa: "تشخیص اسم مصدر (V-ing) کاملاً درست است! اما پیش از افزودن -ing به حرف آخر ریشهٔ فعل دقت کنید.",
      hint2Fa: "قواعد املایی پایه هشتم/دهم: در افعال ختم‌شده به e خاموش (invite / drive / write) حرف e حذف می‌شود (inviting / driving) و در تک‌هجایی‌های CVC (swim / shop / sit / hit) حرف بی‌صدای آخر تکرار می‌شود (swimming / sitting).",
      finalAnswerFa: "املاهای استاندارد: inviting (نه inviteing) · swimming (نه swiming) · driving (نه driveing) · sitting (نه siting).",
      ruleSummaryFa: "املای -ing: حذف e خاموش (invite → inviting) و تکرار بی‌صدای پایانی در CVC (swim → swimming).",
    },
  },
];

export const G11_2_3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع کنکوری: نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری اسم مصدر (Gerund)",
  decisionBranches: [
    {
      conditionFa: "۱. فاعل مصدری و متمم فاعلی",
      choiceEn: "1 Gerund -> Singular Verb | 2 Gerunds + and -> Plural Verb",
      cuesFa: "مفعول جمع میانی فاعل را جمع نمی‌کند؛ My hobby is hiking متمم فاعلی است نه حال استمراری",
      exampleEn: "Swimming is fun. | Fishing and swimming are hobbies.",
    },
    {
      conditionFa: "۲. پس از ۲۴ حرف اضافه، فعل go و تابلوهای NO",
      choiceEn: "Preposition / go / NO + V-ing (negative: not + V-ing)",
      cuesFa: "هر فعلی بلافاصله بعد از حرف اضافه (by, for, in, without, of, ...) فقط V-ing می‌شود",
      exampleEn: "Thanks for inviting me. | No fishing | went shopping",
    },
    {
      conditionFa: "۳. پس از ۲۷ فعل خاص و ۹ فعل حسی (تخصصی)",
      choiceEn: "enjoy / avoid / miss / mind + V-ing | see / hear + Obj + V1 (whole) vs V-ing (part)",
      cuesFa: "پس از افعال تک‌حالته هرگز to + V1 نیاورید؛ در ساخت -ing حذف e و تکرار CVC را چک کنید",
      exampleEn: "He avoids hitting cars. | I saw her washing dishes.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "۱ اسم مصدر در نقش فاعل (فعل مفرد)",
      leftFormulaEn: "Reading books is useful. | Using phones has created...",
      rightTitleFa: "۲ اسم مصدر متصل با and (فعل جمع)",
      rightFormulaEn: "Fishing and swimming are my favorite hobbies.",
      noteFa: "تلهٔ کنکوری: وجود اسم جمع در وسط عبارت فاعلی (books / smart phones) فعل را جمع نمی‌کند؛ فقط دو اسم مصدر با and فعل را جمع می‌کنند.",
    },
    {
      leftTitleFa: "پس از حرف اضافه، go و تابلوی NO (صحیح)",
      leftFormulaEn: "by raising | for inviting | go shopping | No fishing",
      rightTitleFa: "خطای ممنوع: to + V1 یا شکل ساده",
      rightFormulaEn: "NOT: by to raise | NOT: for invite | NOT: NO TO FISH",
      noteFa: "پس از ۲۴ حرف اضافه، اشکال فعل go و تابلوهای NO همیشه شکل -ing به کار می‌رود.",
    },
    {
      leftTitleFa: "افعال تک‌حالتهٔ اسم‌مصدرپذیر و املای استاندارد -ing",
      leftFormulaEn: "enjoy going | avoid hitting | swimming | inviting",
      rightTitleFa: "خطای مصدر با to یا لغزش املای -ing",
      rightFormulaEn: "NOT: enjoy to go | NOT: avoid to hit | NOT: swiming / inviteing",
      noteFa: "حرف e خاموش حذف (inviting) و حرف بی‌صدای پایانی در تک‌هجایی CVC تکرار می‌شود (swimming / hitting).",
    },
    {
      leftTitleFa: "متمم فاعلی و ۹ فعل حسی (V1 کل عمل / V-ing بخشی از عمل)",
      leftFormulaEn: "My hobby is hiking. | saw her wash (all) / washing (part)",
      rightTitleFa: "تمایز با حال استمراری و ممنوعیت to + V1 در فعل حسی",
      rightFormulaEn: "They are studying now. (Continuous) | NOT: saw her to wash",
      noteFa: "در متمم فاعلی فاعل غیرجاندار است؛ در فعل حسی، V1 تمام عمل و V-ing بخشی از عمل در حال وقوع است.",
    },
  ],
  reinforcementItemIds: ["g11-2-3-ref-1", "g11-2-3-ref-2"],
};
