/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-1-1] (`grade-12:g12-1-1`):
 * نکات ۸ تا ۱۱ تخصصی منبع (`grammar.ts` خطوط ۴۱۸–۴۸۰):
 * ۱۶ فعل دومفعولی (پذیرش هر دو شکل مجهول)، مجهول جملات امری (`Let ... be P.P. / mustn't be P.P.`)،
 * مجهول پرسشی `Who → By whom / Whom → Who` و جایگزینی محاوره‌ای `get + P.P.`.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_1_SPECIAL_CASE_DITRANSITIVE_IMP_WHO: SpecialCaseModule = {
  id: "g12-1-1-sc-ditransitive-imp-who",
  titleFa: "مورد ویژه ۲: افعال دومفعولی، مجهول جملات امری (Let / mustn't) و پرسشی Who / Whom",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحه ۳۵ (`grammar.ts` نکات تخصصی ۸ تا ۱۱)",
  generalRuleFa:
    "در جملات خبری تک‌مفعولی، یک مفعول به ابتدای جمله می‌آید و ساختار مجهول با «to be + P.P.» ساخته می‌شود.",
  specialConditionFa:
    "چهار ساختار تخصصی منبع: (۱) ۱۶ فعل دومفعولی (give, send, tell, teach, offer, show, ...) دو شکل مجهول معتبر دارند و آوردن مفعول شخصی در اول جمله ارجح است (He was given the book = The book was given to him)؛ (۲) امری مثبت با «Let + obj + be + P.P.» و امری منفی با «Obj + mustn't be + P.P.» مجهول می‌شود؛ (۳) «Who» فاعلی به «By whom» و «Whom» مفعولی به «Who» تبدیل می‌شود؛ (۴) در بافت محاوره‌ای می‌توان از «get + P.P.» مثل got lost استفاده کرد.",
  generalLabelFa: "جملهٔ معلوم دومفعولی / امری / پرسشی",
  specialLabelFa: "مجهول دومفعولی / Let...be P.P. / mustn't be P.P. / By whom",
  comparisons: [
    {
      generalEn: "I gave him the book yesterday.",
      specialEn: "He was given the book yesterday. = The book was given to him yesterday.",
      noteFa: "مثال رسمی خطوط ۴۲۶–۴۲۸ منبع (نکتهٔ ۸): هر دو شکل مجهول درست‌اند و در آوردن مفعول غیرشخصی، حرف اضافهٔ to/for حفظ می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "Open the door. / Don't open this door.",
      specialEn: "Let the door be opened. / This door mustn't be opened.",
      noteFa: "مثال رسمی خطوط ۴۴۹–۴۵۲ منبع (نکتهٔ ۹): امری مثبت با Let + مفعول + be + P.P. و امری منفی با mustn't be + P.P.",
      origin: "textbook",
    },
    {
      generalEn: "Who taught English last year? / Whom did they meet in the park?",
      specialEn: "By whom was English taught last year? / Who was met in the park yesterday?",
      noteFa: "مثال رسمی خطوط ۴۶۴–۴۶۷ منبع (نکتهٔ ۱۰): Who فاعلی ← By whom + کمکی + فاعل + P.P. و Whom مفعولی ← Who + be + P.P.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-1-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "textbook",
    promptFa: "بر اساس نکات ۹ و ۱۰ منبع، صورت مجهول درست برای دو جملهٔ زیر کدام است؟",
    promptEn: "1) Who taught English last year?  2) Don't open this door.",
    cueHighlight: "Who فاعلی → By whom was ... taught? ← امری منفی → mustn't be + P.P.",
    options: [
      "By whom was English taught last year? / This door mustn't be opened.",
      "Who was English taught last year? / Let this door not opened.",
      "By whom English was taught last year? / This door mustn't opened.",
      "Whom was taught English last year? / Don't be opened this door.",
    ],
    acceptedAnswers: ["By whom was English taught last year? / This door mustn't be opened."],
    optionErrorMap: {
      1: "g12-1-1-pronoun-case-error",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-question-moves-two-aux",
    },
    correctReasonFa:
      "در جملهٔ اول Who پرسشگر فاعل است پس به «By whom was English taught...?» تبدیل می‌شود؛ و امری منفی با «mustn't be + P.P.» (mustn't be opened) مجهول می‌گردد.",
    fullSentenceEn: "By whom was English taught last year? / This door mustn't be opened.",
  },
  focusedHintFa:
    "نکتهٔ طلایی: برای «Who + فعل معلوم» همیشه «By whom + فعل کمکی + نائب فاعل + P.P.» بنویس؛ در امری مثبت «Let + مفعول + be + P.P.» و در امری منفی «مفعول + mustn't be + P.P.» را فراموش نکن.",
  consolidationItems: [
    {
      id: "g12-1-1-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (نکتهٔ ۸ — فعل دومفعولی send؛ هر دو صورت مجهول با مفعول شخصی یا غیرشخصی پذیرفته می‌شوند):",
      promptEn: "Passive of: She sent me an email. → ___",
      cueHighlight: "هم «I was sent an email» و هم «An email was sent to me» (با یا بدون by her) درست است",
      acceptedAnswers: [
        "I was sent an email",
        "I was sent an email.",
        "I was sent an email by her",
        "I was sent an email by her.",
        "An email was sent to me",
        "An email was sent to me.",
        "An email was sent to me by her",
        "An email was sent to me by her.",
      ],
      itemErrorRules: [
        { errorCode: "g12-1-1-pronoun-case-error", pattern: /^\s*me\s+was\b|\bby\s+she\b/i },
        { errorCode: "g12-1-1-missing-be-being-been", pattern: /\b(?:was\s+send|sent\s+to\s+me)\b/i },
      ],
      correctReasonFa:
        "فعل send جزو ۱۶ فعل دومفعولی منبع است؛ بنابراین هر دو صورت «I was sent an email (by her).» و «An email was sent to me (by her).» کاملاً درست‌اند.",
      fullSentenceEn: "I was sent an email (by her). = An email was sent to me (by her).",
    },
    {
      id: "g12-1-1-sc2-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (نکتهٔ ۱۰ — مجهول جملهٔ پرسشی با Who):",
      promptEn: "Passive of: Who wrote this poem? → ___",
      cueHighlight: "Who → By whom + was + نائب فاعل + شکل سوم (written)",
      acceptedAnswers: [
        "By whom was this poem written?",
        "By whom was this poem written",
      ],
      itemErrorRules: [
        { errorCode: "g12-1-1-pronoun-case-error", pattern: /^\s*by\s+who\b|^\s*who\s+was\s+this\s+poem/i },
        { errorCode: "g12-1-1-missing-be-being-been", pattern: /\b(?:wrote|write)\b/i },
      ],
      correctReasonFa:
        "در تبدیل سؤال فاعلی با Who به مجهول، Who به «By whom» تغییر می‌کند و پس از آن فعل کمکی (was) پیش از نائب فاعل می‌آید: By whom was this poem written?",
      fullSentenceEn: "By whom was this poem written?",
    },
    {
      id: "g12-1-1-sc2-c3",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (نکتهٔ ۹ — ترکیب امری مثبت و امری منفی مجهول):",
      promptEn: "________ the gate ________ before midnight, and remember that this room ________ during the exam.",
      cueHighlight: "امری مثبت ← Let + obj + be + P.P. | امری منفی ← mustn't be + P.P.",
      options: [
        "Let / be locked / mustn't be entered",
        "Let / locked / mustn't entered",
        "Let / be lock / mustn't be enter",
        "Is / locked / mustn't be entered",
      ],
      acceptedAnswers: ["Let / be locked / mustn't be entered"],
      optionErrorMap: {
        1: "g12-1-1-missing-be-being-been",
        2: "g12-1-1-missing-be-being-been",
        3: "g12-1-1-question-moves-two-aux",
      },
      correctReasonFa:
        "امری مثبت با «Let the gate be locked» و امری منفی با «this room mustn't be entered» مجهول می‌شود (در هر دو، وجود «be + P.P.» الزامی است).",
      fullSentenceEn: "Let the gate be locked before midnight, and remember that this room mustn't be entered during the exam.",
    },
  ],
};
