/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-1-2]` — فعل `to be` (پایه هفتم، درس ۱).
 * ۱۰۰٪ قاعده‌محور، با پذیرش شکل کامل و مخفف، گارد `Its/It's` و بدون بک‌تیک خام در متن فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import { analyzeContractionAndPosition, analyzeThreeSentenceIntro } from "./verb-to-be";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildThreeSentenceIntroChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeThreeSentenceIntro(sentence);
  const iOk = r.hasFirstPersonI && !r.hasLowercaseI && !r.hasBeAgreementError;
  const sisterOk = r.hasMySister && !r.hasBeAgreementError;
  const weOk = r.hasWePlural && !r.hasBeAgreementError && !r.hasItsError;

  return [
    makeCheck(
      "g7-1-2-ret-i",
      "جملهٔ اول‌شخص با ضمیر بزرگ I و فعل am (یا I'm)",
      iOk,
      r.hasLowercaseI
        ? "ضمیر اول‌شخص I در انگلیسی همیشه با حرف بزرگ نوشته می‌شود: I am یا I'm."
        : r.hasBeAgreementError
          ? "برای ضمیر I فقط از فعل am یا مخفف I'm استفاده کنید (نه I is یا I are)."
          : iOk
            ? "جملهٔ اول‌شخص با I am / I'm به‌درستی نوشته شده است."
            : "یک جملهٔ معرفی با فاعل I و فعل am/I'm بنویسید؛ مانند: I am Ali.",
    ),
    makeCheck(
      "g7-1-2-ret-sister",
      "جملهٔ سوم‌شخص مفرد با My sister و فعل is (یا 's)",
      sisterOk,
      r.hasBeAgreementError
        ? "فاعل My sister مفرد است و همیشه فعل is می‌گیرد (نه are یا am)."
        : sisterOk
          ? "تطابق فاعل مفرد My sister با فعل is به‌خوبی رعایت شده است."
          : "جملهٔ دوم را با فاعل My sister و فعل is بنویسید؛ مانند: My sister is a student.",
    ),
    makeCheck(
      "g7-1-2-ret-we",
      "جملهٔ جمع با We و فعل are (یا We're) و سلامت کلی تطابق",
      weOk,
      r.hasItsError
        ? "برای مخفف It is از آپاستروف استفاده کنید: It's (نه Its)."
        : r.hasBeAgreementError
          ? "تطابق am / is / are را در هر سه جمله بررسی کنید؛ فاعل We همیشه با are می‌آید."
          : weOk
            ? "جملهٔ سوم با We are / We're و تطابق کامل سه شکل فعل to be درست است."
            : "جملهٔ سوم را با فاعل جمع We و فعل are/We're کامل کنید؛ مانند: We are happy.",
    ),
  ];
}

function buildContractionAndPositionChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeContractionAndPosition(sentence);
  const contractionOk = r.hasValidContraction && !r.hasItsError;
  const positionOk =
    r.hasValidPositionRule && !r.hasSingularAfterMany && !r.hasSubjectAfterVerbPrep;
  const fullOk =
    r.wordCount >= 5 &&
    !r.hasBeAgreementError &&
    !r.hasItsError &&
    !r.hasSingularAfterMany &&
    !r.hasSubjectAfterVerbPrep;

  return [
    makeCheck(
      "g7-1-2-ret-contraction",
      "استفاده از مخفف دقیق to be با آپاستروف درست (بدون خطای Its)",
      contractionOk,
      r.hasItsError
        ? "مخفف It is الزاماً آپاستروف دارد: It's (بدون آپاستروف یعنی Its معنای مالکیت می‌دهد)."
        : contractionOk
          ? "شکل مخفف فعل to be با آپاستروف دقیق نوشته شده است."
          : "حداقل یک مخفف صحیح مثل It's، They're، She's یا We're در جمله به کار ببرید.",
    ),
    makeCheck(
      "g7-1-2-ret-position",
      "رعایت یکی از قواعد صفحه ۴۸ (many + اسم جمع یا ضمیر مفعولی بعد از فعل/حرف اضافه)",
      positionOk,
      r.hasSingularAfterMany
        ? "بعد از کلمهٔ many همیشه اسم جمع با s/es می‌آید؛ مانند many friends یا many books."
        : r.hasSubjectAfterVerbPrep
          ? "بعد از فعل یا حرف اضافه (مانند Tell یا talk to) باید ضمیر مفعولی (me / him / her / us / them) بیاید نه ضمیر فاعلی."
          : positionOk
            ? "قاعدهٔ جایگاه کلمات صفحه ۴۸ (اسم جمع پس از many یا ضمیر مفعولی) درست اجرا شده است."
            : "یکی از الگوهای صفحه ۴۸ مانند many books / many friends یا Tell me / talk to him را در جمله بیاورید.",
    ),
    makeCheck(
      "g7-1-2-ret-complete",
      "کامل بودن جمله و سلامت تطابق am / is / are (حداقل ۵ واژه)",
      fullOk,
      r.hasBeAgreementError
        ? "تطابق فعل am / is / are با فاعل جمله را اصلاح کنید."
        : fullOk
          ? "جمله از نظر طول، تطابق فعل to be و قواعد نگارشی کاملاً سالم است."
          : "جملهٔ انگلیسی خود را کمی کامل‌تر (حداقل ۵ واژه) و بدون خطای دستوری بنویسید.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-1-2]` (فعل `to be`) */
export function checkVerbToBeRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  if (!cleaned) {
    return {
      fieldId: field.id,
      sentence: cleaned,
      isReady: false,
      checks: [
        makeCheck(
          `${field.id}-empty`,
          "نوشتن پاسخ بازیابی",
          false,
          "ابتدا جمله‌های انگلیسی خود را بنویسید تا تطابق am/is/are، مخفف‌ها و قواعد صفحه ۴۸ بررسی شوند.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-1-2-contraction-and-position"
      ? buildContractionAndPositionChecks(cleaned)
      : buildThreeSentenceIntroChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
