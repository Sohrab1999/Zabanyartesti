/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-11:g11-3-1` (جملات شرطی نوع اول).
 * پوشش ۳ محور: (۱) الگوی پایه/جابه‌جایی/ویرگول، (۲) گسترش جواب شرط، و (۳) حال استمراری/کامل در بند if یا سؤالی.
 */

import {
  detectForbiddenIfVerb,
  detectIfClauseQuestion,
  detectIfClauseTense,
  detectMainClausePattern,
  splitConditionalSentence,
  type ForbiddenIfVerbKind,
  type SplitConditionalResult,
} from "./conditional-clauses";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const FORBIDDEN_LABELS: Record<NonNullable<ForbiddenIfVerbKind>, string> = {
  will: "«will / won't / 'll»",
  "going-to": "«be going to»",
  would: "«would»",
  was: "«was»",
};

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function forbiddenIfMsg(kind: NonNullable<ForbiddenIfVerbKind>): string {
  return `طبق نکتهٔ ۶ منبع، بعد از if هرگز از ${FORBIDDEN_LABELS[kind]} استفاده نمی‌شود؛ بند شرط باید در زمان حال باشد.`;
}

function checkComma(split: SplitConditionalResult): { ok: boolean; msg: string } {
  if (split.ifPosition === "start" && !split.hasCommaAfterInitialIf) {
    return { ok: false, msg: "وقتی جمله با «If» شروع می‌شود، بین بند شرط و جواب شرط ویرگول (,) بگذارید." };
  }
  if (split.ifPosition === "middle" && split.hasCommaBeforeMiddleIf) {
    return { ok: false, msg: "وقتی «if» در وسط جمله می‌آید، ویرگول پیش از if باید حذف شود (You will learn a lot if you study more.)." };
  }
  return {
    ok: true,
    msg: split.ifPosition === "start"
      ? "ویرگول پس از بند If در ابتدای جمله به‌درستی رعایت شده است."
      : "جابه‌جایی بندها با حذف ویرگول پیش از if در وسط جمله کاملاً درست است.",
  };
}

function analyze(sentence: string, split: SplitConditionalResult) {
  const forbidden = detectForbiddenIfVerb(split.ifClause);
  const ifQuestion = detectIfClauseQuestion(split.ifClause);
  const ifInfo = detectIfClauseTense(split.ifClause);
  const mainKind = detectMainClausePattern(split.mainClause, split.endsWithQuestionMark);
  const comma = checkComma(split);
  const hasValidIf = split.ifPosition !== "none" && !forbidden && !ifQuestion && ifInfo.tense !== "past-invalid";
  const ifClean = hasValidIf && !ifInfo.missingThirdPersonS;
  const baseComplete = wordCount(sentence) >= 6 && split.ifClause.length > 2 && split.mainClause.length > 2 && comma.ok;
  return { forbidden, ifQuestion, ifInfo, mainKind, comma, hasValidIf, ifClean, baseComplete };
}

function ifIssueFeedback(a: ReturnType<typeof analyze>, split: SplitConditionalResult, checkThirdPerson: boolean): string {
  if (split.ifPosition === "none") return "حرف ربط «if» در جمله دیده نشد؛ جمله باید شامل بند شرط با if و جواب شرط باشد.";
  if (a.ifQuestion) return "سؤالی‌سازی هرگز روی بند if انجام نمی‌شود؛ بند if خبری می‌ماند و جواب شرط سؤالی می‌شود (نکتهٔ ۲).";
  if (a.forbidden) return forbiddenIfMsg(a.forbidden);
  if (a.ifInfo.tense === "past-invalid") return "در بند if شرطی نوع اول زمان حال به کار ببرید، نه گذشته.";
  if (checkThirdPerson && a.ifInfo.missingThirdPersonS) return "در بند if با فاعل سوم‌شخص مفرد (he/she/it)، افزودن «-s/-es» یا «doesn't» را فراموش نکنید.";
  return "بند if بدون هیچ فعل ممنوعه (will / be going to / would / was) و در زمان حال نوشته شده است.";
}

function checkBasicSwap(sentence: string, split: SplitConditionalResult): RetrievalCheckItem[] {
  const a = analyze(sentence, split);
  const mainOk = a.mainKind === "will" || a.mainKind === "modal" || a.mainKind === "going-to" || a.mainKind === "imperative";
  const harmonyMsg = !a.hasValidIf
    ? "ابتدا بند if را به زمان حال ساده (بدون will/going to/would/was) اصلاح کنید."
    : a.ifInfo.missingThirdPersonS
      ? "در بند if با فاعل سوم‌شخص مفرد (he/she/it)، افزودن «-s/-es» یا «doesn't» را فراموش نکنید."
      : a.mainKind === "would-or-past"
        ? "در شرطی نوع اول از «would» یا فعل گذشته در جواب شرط استفاده نمی‌شود؛ از «will» استفاده کنید."
        : a.mainKind === "will"
          ? "هماهنگی زمان حال در بند if با آیندهٔ ساده (will) در جواب شرط کاملاً درست است."
          : mainOk
            ? "ساختار شما درست است؛ استفاده از فعل ناقص/be going to/امری نیز در جواب شرط نوع اول جایگزین مجاز will است."
            : "در جواب شرط از «will + V1» (یا یکی از جایگزین‌های مجاز مثل can/may/be going to) استفاده کنید.";

  return [
    mk("g11-3-1-if-red-line", "وجود بند if و رعایت خط قرمز نکتهٔ ۶ (ممنوعیت will/going to/would/was)", a.hasValidIf, ifIssueFeedback(a, split, false)),
    mk("g11-3-1-tense-harmony", "هماهنگی زمان حال در بند if (با -s سوم‌شخص) و آینده در جواب شرط", a.ifClean && mainOk, harmonyMsg),
    mk("g11-3-1-comma-and-complete", "کامل بودن دو بند و رعایت قاعدهٔ ویرگول", a.baseComplete,
      wordCount(sentence) < 6 || !split.mainClause ? "جمله باید هر دو بند شرط و جواب شرط را کامل داشته باشد (حداقل ۶ واژه)." : a.comma.msg),
  ];
}

function checkMainVariants(sentence: string, split: SplitConditionalResult): RetrievalCheckItem[] {
  const a = analyze(sentence, split);
  const expandedMain = a.mainKind === "modal" || a.mainKind === "going-to" || a.mainKind === "imperative";
  const mainMsg = a.mainKind === "would-or-past"
    ? "به‌جای «would» یا گذشته، در جواب شرط از فعل ناقص (can/may/must/should)، «be going to» یا امری استفاده کنید."
    : a.mainKind === "modal"
      ? "کاربرد فعل ناقص (نکتهٔ ۱ منبع) در جواب شرط کاملاً درست است."
      : a.mainKind === "going-to"
        ? "کاربرد ساختار قصد آینده «be going to» (نکتهٔ ۴ منبع) در جواب شرط کاملاً درست است."
        : a.mainKind === "imperative"
          ? "کاربرد جملهٔ امری (نکتهٔ ۳ منبع) در جواب شرط کاملاً درست است."
          : "در این بخش به‌جای will ساده، یکی از سه الگوی نکتهٔ ۱، ۳ یا ۴ (فعل ناقص، be going to یا امری) را به کار ببرید.";

  return [
    mk("g11-3-1-mv-if-clean", "صحت بند if (زمان حال، بدون will / be going to / would / was)", a.ifClean, ifIssueFeedback(a, split, true)),
    mk("g11-3-1-mv-expanded-main", "کاربرد جایگزین مجاز در جواب شرط (can/may/must/should، be going to یا امری)", expandedMain, mainMsg),
    mk("g11-3-1-mv-complete", "کامل بودن دو بند و رعایت ویرگول", a.baseComplete,
      wordCount(sentence) < 6 || !split.mainClause ? "هر دو بند جمله را کامل بنویسید (حداقل ۶ واژه)." : a.comma.msg),
  ];
}

function checkIfVariantsOrQuestion(sentence: string, split: SplitConditionalResult): RetrievalCheckItem[] {
  const a = analyze(sentence, split);
  const hasExpandedIf = a.ifInfo.tense === "present-continuous" || a.ifInfo.tense === "present-perfect";
  const hasValidQuestion = a.mainKind === "question" && !a.ifQuestion;
  const complete = a.baseComplete && a.mainKind !== "would-or-past" && (!hasValidQuestion || split.endsWithQuestionMark);

  const targetMsg = hasExpandedIf
    ? `کاربرد ${a.ifInfo.tense === "present-continuous" ? "حال استمراری" : "حال کامل"} در بند if (نکتهٔ ۵ منبع) به‌درستی شناسایی شد.`
    : hasValidQuestion
      ? "سؤالی‌سازی روی جواب شرط (نکتهٔ ۲ منبع) با حفظ حالت خبری بند if کاملاً درست است."
      : "در این جمله یا از حال استمراری/حال کامل در بند if استفاده کنید (مثل If you are studying... / If he has written...) یا جواب شرط را سؤالی کنید (Will you ... if ...?).";
  const completeMsg = a.mainKind === "would-or-past"
    ? "در شرطی نوع اول از «would» در جواب شرط استفاده نکنید."
    : hasValidQuestion && !split.endsWithQuestionMark
      ? "جملهٔ شرطی پرسشی باید با علامت سؤال (?) پایان یابد."
      : wordCount(sentence) < 6 ? "جمله باید هر دو بند شرط و جواب شرط را کامل داشته باشد (حداقل ۶ واژه)." : a.comma.msg;

  return [
    mk("g11-3-1-iq-valid-if", "صحت بند if (خبری و بدون will / be going to / would / was)", a.ifClean, ifIssueFeedback(a, split, true)),
    mk("g11-3-1-iq-target-pattern", "کاربرد حال استمراری/کامل در بند if (نکتهٔ ۵) یا سؤالی روی جواب شرط (نکتهٔ ۲)", a.ifClean && (hasExpandedIf || hasValidQuestion), targetMsg),
    mk("g11-3-1-iq-complete", "کامل بودن جمله، نبود would و نگارش صحیح (ویرگول / علامت سؤال)", complete, completeMsg),
  ];
}

export function checkFirstConditionalRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const split = splitConditionalSentence(sentence);
  const checks = field.targetTense === "g11-3-1-basic-swap"
    ? checkBasicSwap(sentence, split)
    : field.targetTense === "g11-3-1-main-variants"
      ? checkMainVariants(sentence, split)
      : checkIfVariantsOrQuestion(sentence, split);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
