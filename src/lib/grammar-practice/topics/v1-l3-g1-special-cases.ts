/**
 * دو چرخهٔ ۶مرحله‌ای استثناها و موارد ویژهٔ مبحث [l3-g1] (`vision-one:l3-g1`):
 * ۱) دو عمل هم‌زمان و طولانی با While / When / As (هر دو جمله‌واره گذشته استمراری — خط ۲۳۸ منبع)
 * ۲) منع استمراری برای افعال حالتی/حسی (see, hear, know, want, need — خط ۲۴۴ و تست‌های ۵۴، ۵۷، ۵۹)
 */

import { REGULARIZED_IRREGULAR_PATTERN } from "../irregular-verb-detector";
import type { SpecialCaseModule } from "../types";

export const V1_L3_G1_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l3-g1-sc-parallel-actions",
    titleFa: "مورد ویژهٔ ۱: دو عمل هم‌زمان و طولانی با While / When / As (هر دو طرف گذشته استمراری)",
    sourceRefFa: "برگرفته از ردیف سوم جدول ترکیب Vision 1 (درس ۳، خط ۲۳۸)",
    generalRuleFa:
      "در ترکیب رایج while / when، یک عمل طولانی در جریان (was/were + V-ing) توسط یک عمل کوتاه و ناگهانی (گذشته ساده V2) قطع می‌شود.",
    specialConditionFa:
      "اما وقتی دو عمل هر دو طولانی و هم‌زمان در جریان باشند و هیچ‌کدام دیگری را قطع نکند، هر دو طرف جمله به شکل گذشته استمراری (was/were + V-ing) می‌آیند.",
    generalLabelFa: "عمل پس‌زمینه + عمل قطع‌کننده:",
    specialLabelFa: "دو عمل طولانی و هم‌زمان (هر دو استمراری):",
    comparisons: [
      {
        generalEn: "While John was sleeping, someone stole his car.",
        specialEn: "While my mother was cooking, I was studying.",
        noteFa: "دزدیده شدن ماشین یک عمل کوتاه و قطع‌کننده است (stole)، اما آشپزی و درس خواندن هر دو هم‌زمان جریان داشتند (was cooking / was studying).",
        origin: "textbook",
      },
      {
        generalEn: "She was cleaning her room when somebody knocked at the door.",
        specialEn: "While Ali was reading a book, his sister was drawing a picture.",
        noteFa: "در زدن ناگهانی است (knocked)، اما خواندن کتاب و نقاشی کشیدن دو کار طولانی و موازی در گذشته‌اند.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l3-g1-sc1-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "While I was reading a book, my brother ___ (watch) TV.",
      promptFa: "چون هر دو عمل طولانی و هم‌زمان بوده‌اند، شکل درست فعل را برای فاعل مفرد my brother انتخاب کنید.",
      cueHighlight: "While I was reading · my brother (مفرد، هم‌زمان)",
      options: ["was watching", "watched", "is watching", "were watching"],
      acceptedAnswers: ["was watching"],
      optionErrorMap: {
        1: "l3g1-swapped-when-while-tenses",
        2: "l3g1-present-continuous-in-past",
        3: "l3g1-wrong-was-were-agreement",
      },
      correctReasonFa: "خواندن کتاب و تماشای تلویزیون دو عمل طولانی و هم‌زمان هستند و فاعل my brother مفرد است: was watching.",
      fullSentenceEn: "While I was reading a book, my brother was watching TV.",
    },
    focusedHintFa:
      "آیا تماشای تلویزیون خواندن کتاب را ناگهان قطع کرد یا هر دو هم‌زمان جریان داشتند؟ چون دو عمل موازی‌اند و فاعل مفرد است ← was watching.",
    consolidationItems: [
      {
        id: "v1-l3-g1-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "While the students were writing, the teacher ___ (walk) around the class.",
        promptFa: "شکل درست فعل walk را برای دومین عمل طولانی و هم‌زمان بنویسید.",
        cueHighlight: "While ... were writing · the teacher (مفرد)",
        acceptedAnswers: ["was walking"],
        itemErrorRules: [
          { errorCode: "l3g1-swapped-when-while-tenses", exactWrong: ["walked"] },
          { errorCode: "l3g1-wrong-was-were-agreement", exactWrong: ["were walking"] },
          { errorCode: "l3g1-present-continuous-in-past", exactWrong: ["is walking", "walks", "walk"] },
          { errorCode: "l3g1-missing-was-were", exactWrong: ["walking"] },
        ],
        correctReasonFa: "قدم زدن معلم هم‌زمان با نوشتن دانش‌آموزان در جریان بود و فاعل the teacher مفرد است: was walking.",
        fullSentenceEn: "While the students were writing, the teacher was walking around the class.",
      },
      {
        id: "v1-l3-g1-sc1-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "While my parents were talking in the living room, we ___ (play) chess.",
        promptFa: "شکل درست فعل play را برای فاعل جمع we در دو عمل هم‌زمان بنویسید.",
        cueHighlight: "While ... were talking · we (جمع)",
        acceptedAnswers: ["were playing"],
        itemErrorRules: [
          { errorCode: "l3g1-wrong-was-were-agreement", exactWrong: ["was playing"] },
          { errorCode: "l3g1-swapped-when-while-tenses", exactWrong: ["played"] },
          { errorCode: "l3g1-present-continuous-in-past", exactWrong: ["are playing", "play"] },
          { errorCode: "l3g1-missing-was-were", exactWrong: ["playing"] },
        ],
        correctReasonFa: "هر دو عمل هم‌زمان و طولانی بوده‌اند و برای فاعل جمع we باید از were + V-ing استفاده کرد: were playing.",
        fullSentenceEn: "While my parents were talking in the living room, we were playing chess.",
      },
    ],
  },
  {
    id: "v1-l3-g1-sc-stative-verbs",
    titleFa: "مورد ویژهٔ ۲: منع استمراری برای افعال حالتی و حسی (see, hear, know, want, need)",
    sourceRefFa: "برگرفته از نکتهٔ Vision 1 (درس ۳، خط ۲۴۴) و تست‌های خطوط ۵۴، ۵۷ و ۵۹",
    generalRuleFa:
      "در جملات گذشته استمراری، برای بیان کارهای کنشی و در جریان از ساختار was/were + V-ing استفاده می‌کنیم.",
    specialConditionFa:
      "اما افعال حالتی و حسی (مانند want، know، need، see و hear) حتی در بافت گذشته استمراری به صورت استمراری نمی‌آیند و در زمان گذشته ساده (saw، heard، knew، wanted، needed) به کار می‌روند.",
    generalLabelFa: "فعل کنشی در جریان (استمراری):",
    specialLabelFa: "فعل حالتی/ادراکی (فقط گذشته ساده):",
    comparisons: [
      {
        generalEn: "While Zahra was walking along the street, ...",
        specialEn: "... she heard a noise behind her.  (✗ was hearing)",
        noteFa: "فعل walking کنشی و طولانی است، اما hear فعل حسی/حالتی است و به شکل گذشته سادهٔ heard می‌آید.",
        origin: "textbook",
      },
      {
        generalEn: "While he was swimming in the river, ...",
        specialEn: "... he saw a big black fish.  (✗ was seeing)",
        noteFa: "فعل swimming عمل پس‌زمینه است، اما see در معنای «دیدن» استمراری نمی‌شود و به صورت saw به کار می‌رود.",
        origin: "textbook",
      },
      {
        generalEn: "She was cleaning her room when the teacher called.",
        specialEn: "He didn't know the answer when the teacher asked him.  (✗ wasn't knowing)",
        noteFa: "فعل know حالتی است؛ بنابراین حتی در کنار when نیز شکل منفی گذشته ساده (didn't know) می‌گیرد.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l3-g1-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "While she was crossing the street, she ___ an accident.",
      promptFa: "با توجه به حسی و کوتاه بودن فعل see، گزینهٔ دستوری درست را انتخاب کنید.",
      cueHighlight: "While ... was crossing · فعل حسی see",
      options: ["saw", "was seeing", "were seeing", "sees"],
      acceptedAnswers: ["saw"],
      optionErrorMap: {
        1: "l3g1-state-verb-in-continuous",
        2: "l3g1-state-verb-in-continuous",
        3: "l3g1-present-continuous-in-past",
      },
      correctReasonFa: "فعل see یک فعل حسی/حالتی و کوتاه است و در این بافت استمراری نمی‌شود؛ گذشته سادهٔ بی‌قاعدهٔ saw درست است.",
      fullSentenceEn: "While she was crossing the street, she saw an accident.",
    },
    focusedHintFa:
      "فعل see فعل حسی/ادراکی و کوتاه است و استمراری نمی‌شود ← شکل گذشته سادهٔ بی‌قاعدهٔ saw.",
    consolidationItems: [
      {
        id: "v1-l3-g1-sc2-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "He ___ (not know) the answer when the teacher asked him.",
        promptFa: "صورت منفی درست فعل حالتی know را در گذشته بنویسید (didn't know یا did not know).",
        cueHighlight: "not know (حالتی) · when ... asked",
        acceptedAnswers: ["didn't know", "did not know"],
        itemErrorRules: [
          { errorCode: "l3g1-state-verb-in-continuous", exactWrong: ["wasn't knowing", "was not knowing", "weren't knowing", "were not knowing"] },
          { errorCode: "l3g1-present-continuous-in-past", exactWrong: ["doesn't know", "does not know", "don't know", "isn't knowing"] },
          { errorCode: "l3g1-missing-was-were", exactWrong: ["not knowing", "knowing"] },
        ],
        correctReasonFa: "فعل حالتی know استمراری نمی‌شود؛ پس شکل منفی آن در گذشته با didn't + V1 ساخته می‌شود: didn't know.",
        fullSentenceEn: "He didn't know the answer when the teacher asked him.",
      },
      {
        id: "v1-l3-g1-sc2-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "textbook",
        promptEn: "While I was walking in the park, I ___ (hear) a strange noise.",
        promptFa: "شکل گذشته سادهٔ فعل حسی و بی‌قاعدهٔ hear را بنویسید.",
        cueHighlight: "While ... was walking · hear (حسی و بی‌قاعده)",
        acceptedAnswers: ["heard"],
        itemErrorRules: [
          { errorCode: "l3g1-state-verb-in-continuous", exactWrong: ["was hearing", "were hearing"] },
          { errorCode: "l3g1-present-continuous-in-past", exactWrong: ["am hearing", "hear", "hears"] },
          { errorCode: "l3g1-missing-was-were", exactWrong: ["hearing"] },
          { errorCode: "l3g1-swapped-when-while-tenses", pattern: REGULARIZED_IRREGULAR_PATTERN },
        ],
        correctReasonFa: "فعل حسی hear استمراری نمی‌شود و شکل دوم بی‌قاعدهٔ آن heard است.",
        fullSentenceEn: "While I was walking in the park, I heard a strange noise.",
      },
    ],
  },
];
