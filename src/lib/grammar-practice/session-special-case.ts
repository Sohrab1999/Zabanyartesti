/**
 * گذارهای خالص چرخهٔ ۶مرحله‌ای مورد ویژه / استثنا (Special Case 6-Step Cycle).
 * گام ۱: قاعدهٔ عمومی ← گام ۲: شرط ویژه ← گام ۳: مقایسه ← گام ۴: تمرین تشخیص
 * ← گام ۵: راهنمایی خطا (در صورت نیاز) ← گام ۶: تمرین تثبیت در بافت تازه.
 */

import { evaluatePracticeAnswer, findErrorRuleByCode } from "./evaluator";
import {
  checkCompletionCriteria,
  getActiveSpecialCase,
  getTopicSpecialCases,
  type AttemptFeedback,
  type GrammarSessionState,
} from "./session-types";
import type { GrammarPracticeTopic, PracticeItem, SpecialCaseModule } from "./types";

export interface SubmitSpecialCaseInput {
  rawInput: string;
  selectedOptionIndex?: number;
}

/** حرکت روی گام‌های آموزشی ۱ ← ۲ ← ۳ ← ۴ (و از ۵ ← ۴ برای تلاش مجدد) */
export function advanceSpecialCaseStep(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
): GrammarSessionState {
  if (state.phase !== "special-case" || !getActiveSpecialCase(state, topic)) return state;
  const { step } = state.specialCase;
  if (step === 1 || step === 2 || step === 3) {
    return {
      ...state,
      specialCase: { ...state.specialCase, step: (step + 1) as 2 | 3 | 4, lastFeedback: null },
    };
  }
  if (step === 5) {
    return {
      ...state,
      specialCase: { ...state.specialCase, step: 4, lastFeedback: null },
    };
  }
  return state;
}

function buildDiagnosticFeedback(
  item: PracticeItem,
  topic: GrammarPracticeTopic,
  activeModule: SpecialCaseModule,
  status: "correct" | "grammar-error" | "spelling-mistake" | "ambiguous",
  errorCode: string | undefined,
  matchedAnswer: string | undefined,
): AttemptFeedback {
  if (status === "correct") {
    return {
      status, hintLevel: 0, canRetry: false, canAdvance: true, matchedAnswer,
      messageFa: `درست است! ${item.correctReasonFa}`,
    };
  }
  if (status === "spelling-mistake") {
    return {
      status, hintLevel: 0, canRetry: true, canAdvance: false, matchedAnswer,
      messageFa: "ساختار شما نزدیک است؛ فقط یک لغزش املایی کوچک وجود دارد. دوباره بررسی کنید.",
    };
  }
  const rule = findErrorRuleByCode(topic.errorTaxonomy, errorCode);
  return {
    status, hintLevel: 1, canRetry: true, canAdvance: false, errorCode,
    messageFa: rule?.hints.hint1Fa ?? activeModule.focusedHintFa ?? topic.ambiguousFallbackFa,
    ruleSummaryFa: rule?.hints.ruleSummaryFa,
  };
}

/** بررسی پاسخ در گام ۴ (تشخیص) یا گام ۶ (تثبیت در بافت تازه) با گذار خودکار بین چند چرخه */
export function submitSpecialCaseAnswer(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
  input: SubmitSpecialCaseInput,
): GrammarSessionState {
  if (state.phase !== "special-case") return state;
  const modules = getTopicSpecialCases(topic);
  const sc = getActiveSpecialCase(state, topic);
  if (!sc) return state;

  if (state.specialCase.step === 4) {
    const evalRes = evaluatePracticeAnswer({
      item: sc.diagnosticItem,
      rawInput: input.rawInput,
      selectedOptionIndex: input.selectedOptionIndex,
      topicErrorRules: topic.errorTaxonomy,
    });
    const feedback = buildDiagnosticFeedback(
      sc.diagnosticItem, topic, sc, evalRes.status, evalRes.errorCode, evalRes.matchedAnswer,
    );
    if (evalRes.status === "correct") {
      return { ...state, specialCase: { ...state.specialCase, step: 6, lastFeedback: feedback } };
    }
    if (evalRes.status === "spelling-mistake") {
      return { ...state, specialCase: { ...state.specialCase, lastFeedback: feedback } };
    }
    return {
      ...state,
      specialCase: {
        ...state.specialCase,
        step: 5,
        diagnosticAttempts: state.specialCase.diagnosticAttempts + 1,
        lastFeedback: feedback,
      },
    };
  }

  if (state.specialCase.step === 6) {
    const item = sc.consolidationItems[state.specialCase.consolidationIndex];
    if (!item) return state;
    const evalRes = evaluatePracticeAnswer({
      item,
      rawInput: input.rawInput,
      selectedOptionIndex: input.selectedOptionIndex,
      topicErrorRules: topic.errorTaxonomy,
    });
    const feedback = buildDiagnosticFeedback(
      item, topic, sc, evalRes.status, evalRes.errorCode, evalRes.matchedAnswer,
    );
    if (evalRes.status !== "correct") {
      return { ...state, specialCase: { ...state.specialCase, lastFeedback: feedback } };
    }

    const passedConsolidationIds = state.specialCase.consolidationPassedIds.includes(item.id)
      ? state.specialCase.consolidationPassedIds
      : [...state.specialCase.consolidationPassedIds, item.id];
    const nextIdx = state.specialCase.consolidationIndex + 1;
    const finishedCurrentCycle = nextIdx >= sc.consolidationItems.length;

    if (!finishedCurrentCycle) {
      return {
        ...state,
        specialCase: {
          ...state.specialCase,
          consolidationIndex: nextIdx,
          consolidationPassedIds: passedConsolidationIds,
          lastFeedback: feedback,
        },
      };
    }

    const nextPassedCycleIds = state.specialCase.passedIds.includes(sc.id)
      ? state.specialCase.passedIds
      : [...state.specialCase.passedIds, sc.id];
    const nextCycleIndex = state.specialCase.activeIndex + 1;

    if (nextCycleIndex < modules.length) {
      return {
        ...state,
        specialCase: {
          activeIndex: nextCycleIndex,
          passedIds: nextPassedCycleIds,
          step: 1,
          diagnosticAttempts: 0,
          consolidationIndex: 0,
          consolidationPassedIds: [],
          lastFeedback: null,
          passed: false,
        },
      };
    }

    const completedAll: GrammarSessionState = {
      ...state,
      specialCase: {
        ...state.specialCase,
        passedIds: nextPassedCycleIds,
        consolidationPassedIds: passedConsolidationIds,
        lastFeedback: feedback,
        passed: true,
      },
    };
    const completion = checkCompletionCriteria(completedAll, topic);
    return { ...completedAll, phase: completion.isComplete ? "completed" : "practice" };
  }

  return state;
}
