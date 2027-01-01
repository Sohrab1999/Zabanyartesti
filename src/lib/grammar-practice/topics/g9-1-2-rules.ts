/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-1-2] (درس ۱ پایه نهم، صفحات ۱۸ و ۱۹ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_1_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-1-2-i-were-in-past",
    titleFa: "استفاده از were برای فاعل I در زمان گذشته به جای was",
    signalFa: "نوشتن I were یا Were I در زمان گذشته به جای I was / Was I.",
    pattern: /\bi\s+were(?:n't)?\b|\bwere\s+i\b/i,
    hints: {
      hint1Fa: "در زمان گذشته ساده، فعل was شکل گذشتهٔ کدام دو فعل زمان حال است؟",
      hint2Fa: "چون was گذشتهٔ am و is هر دو است، برای فاعل I در گذشته همیشه از was استفاده می‌کنیم.",
      finalAnswerFa: "نمونهٔ درست: I was at home yesterday. / Was I late?",
      ruleSummaryFa: "در گذشته ساده: I / He / She / It -> was | You / We / They -> were.",
    },
  },
  {
    code: "g9-1-2-using-did-or-do-with-to-be",
    titleFa: "آوردن فعل کمکی do / does / did در کنار فعل to be",
    signalFa: "سؤالی یا منفی کردن to be با Did you were یا He didn't was یا Do you are.",
    pattern: /\b(?:do|does|did|don't|doesn't|didn't)\s+(?:[a-z]+\s+)?(?:am|is|are|was|were)\b/i,
    hints: {
      hint1Fa: "طبق قواعد طلایی صفحهٔ ۱۸ کتاب، آیا فعل to be برای سؤالی یا منفی شدن به do/does/did نیاز دارد؟",
      hint2Fa: "فعل do/did را حذف کنید؛ برای سؤال خود am/is/are/was/were را اول جمله بیاورید و برای منفی فقط not/n't بیفزایید.",
      finalAnswerFa: "نمونهٔ درست: Were you at school? / He wasn't sick.",
      ruleSummaryFa: "فعل to be خودکفاست: سؤالی با جابه‌جایی (Was I? / Were you?) و منفی با افزودن not / n't.",
    },
  },
  {
    code: "g9-1-2-mixing-present-and-past-be",
    titleFa: "ناسازگاری زمان فعل to be (حال یا گذشته) با قید زمان جمله",
    signalFa: "آوردن am/is/are کنار قید گذشته (yesterday / last night) یا was/were کنار now / today.",
    pattern:
      /\b(?:i\s+(?:am|'m)|(?:he|she|it)\s+(?:is|'s)|(?:you|we|they)\s+(?:are|'re))\b[^,;.]*\b(?:yesterday|last\s+(?:night|week))\b|\b(?:was|were)\b[^,;.]*\b(?:right\s+now|now)\b/i,
    hints: {
      hint1Fa: "به قید زمان جمله نگاه کنید؛ به زمان «اکنون/امروز» اشاره دارد یا «دیروز/گذشته»؟",
      hint2Fa: "برای قیدهای گذشته (yesterday / last night) از was/were و برای زمان حال (now) از am/is/are استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: He was absent yesterday. / They are here now.",
      ruleSummaryFa: "حال ساده (now): am / is / are | گذشته ساده (yesterday / last night): was / were.",
    },
  },
  {
    code: "g9-1-2-plural-singular-be-mismatch",
    titleFa: "ناهماهنگی شمار فاعل و فعل to be (مانند they was یا he were)",
    signalFa: "به‌کاربردن is/was برای جمع (you/we/they/friends) یا are/were برای he/she/it.",
    pattern:
      /\b(?:you|we|they|friends)\s+(?:is|isn't|was|wasn't|am)\b|\b(?:he|she|it)\s+(?:are|aren't|were|weren't|am)\b/i,
    hints: {
      hint1Fa: "فاعل جمله مفرد است یا جمع (یا ضمیر you)؟",
      hint2Fa: "برای فاعل جمع و ضمیر you همواره در حال از are و در گذشته از were استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: They were happy last night. / You are very kind.",
      ruleSummaryFa: "مفرد (I/he/she/it) در گذشته = was | جمع و you (you/we/they) در گذشته = were.",
    },
  },
];

export const G9_1_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول دوگانهٔ to be در حال (am/is/are) و گذشته (was/were) بدون do/did",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. صرف زمان حال ساده و شکل‌های مخفف (I'm, You're, He's, She's, It's, We're, They're)",
      choiceEn: "I am (I'm) | He/She/It is ('s) | You/We/They are ('re)",
      cuesFa: "برای زمان اکنون/امروز، فعل به شکل am / is / are می‌آید و با جابه‌جایی سؤالی و با not منفی می‌شود",
      exampleEn: "Am I? / I am not (I'm not) | Is he? / isn't | Are they? / aren't",
    },
    {
      conditionFa: "۲. صرف زمان گذشته ساده: گروه was در برابر گروه were",
      choiceEn: "I / He / She / It -> was (wasn't) | You / We / They -> were (weren't)",
      cuesFa: "توجه ویژه: در گذشته ساده، I هم مثل he/she/it فعل was می‌گیرد، و were مخصوص you/we/they است",
      exampleEn: "I was at home yesterday. / Was she at school? / We weren't tired.",
    },
    {
      conditionFa: "۳. خودکفایی کامل فعل to be در سؤالی و منفی بدون do / does / did",
      choiceEn: "Question: Was/Were + Subject ... ? | Negative: Subject + was/were + not (n't)",
      cuesFa: "هرگز did یا do/does را کنار am/is/are/was/were نگذارید",
      exampleEn: "Were you at school yesterday? / He was not (wasn't) sick.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "فاعل I در گذشته: I was",
      leftFormulaEn: "I was at home yesterday. / Was I late?",
      rightTitleFa: "اشتباه رایج I were در گذشته",
      rightFormulaEn: "NOT I were at home yesterday.",
      noteFa: "فعل was گذشتهٔ هر دو فعل am و is است؛ بنابراین I در گذشته was می‌گیرد.",
    },
    {
      leftTitleFa: "سؤالی و منفی بدون do/did",
      leftFormulaEn: "Were they at home? / They weren't tired.",
      rightTitleFa: "افزودن فعل کمکی اضافی do/did کنار to be",
      rightFormulaEn: "NOT Did they were at home? / NOT They didn't was tired.",
      noteFa: "برای سؤالی فقط جای to be و فاعل عوض می‌شود و برای منفی not/n't می‌گیرد.",
    },
    {
      leftTitleFa: "تطابق فاعل جمع با are / were",
      leftFormulaEn: "They are here now. / They were happy last night.",
      rightTitleFa: "به‌کاربردن is/was برای فاعل جمع یا برعکس",
      rightFormulaEn: "NOT They was happy last night. / NOT He were sick.",
      noteFa: "گروه جمع و you با are/were و گروه مفرد (با I) در گذشته با was می‌آید.",
    },
  ],
  reinforcementItemIds: ["g9-1-2-ref-1", "g9-1-2-ref-2"],
};
