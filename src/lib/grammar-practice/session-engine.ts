/**
 * ماشین حالت نشست تطبیقی تمرین گرامر (Pure Reducer / State Transitions).
 * پوشش کامل: تشخیصی، راهنمای ۳مرحله‌ای، تمرین انتقالی، بازآموزی پس از ۲ خطای پیاپی،
 * چرخهٔ ۶مرحله‌ای مورد ویژه، ثبت جداگانهٔ استدلال/اطمینان و معیار پایان.
 */

import { evaluatePracticeAnswer } from "./evaluator";
import {
  buildCorrectFeedback,
  buildErrorFeedback,
  buildSpellingFeedback,
  insertAfterIndex,
  resolveRemediationTransition,
} from "./session-feedback";
import {
  advanceSpecialCaseStep,
  submitSpecialCaseAnswer,
  type SubmitSpecialCaseInput,
} from "./session-special-case";
import {
  checkCompletionCriteria,
  createInitialSessionState,
  findPracticeItemById,
  getCurrentPracticeItem,
  getTopicSpecialCases,
  type GrammarSessionState,
  type HintLevel,
  type ReasoningLogEntry,
} from "./session-types";
import type { GrammarPracticeTopic } from "./types";

export * from "./session-types";
export { advanceSpecialCaseStep, submitSpecialCaseAnswer };
export type { SubmitSpecialCaseInput };

export interface SubmitAnswerInput {
  rawInput: string;
  selectedOptionIndex?: number;
}

export function createPracticeSession(topic: GrammarPracticeTopic): GrammarSessionState {
  return createInitialSessionState(topic);
}

/** ثبت پاسخ یک پرسش تشخیصی در ابتدای نشست */
export function answerDiagnosticItem(
  state: GrammarSessionState,
  itemId: string,
  selectedIndex: number,
): GrammarSessionState {
  if (state.phase !== "diagnostic") return state;
  return { ...state, diagnosticAnswers: { ...state.diagnosticAnswers, [itemId]: selectedIndex } };
}

/** پایان مرحلهٔ تشخیصی و ورود به جریان تمرین تطبیقی */
export function completeDiagnosticPhase(state: GrammarSessionState): GrammarSessionState {
  if (state.phase !== "diagnostic") return state;
  return { ...state, phase: "practice", diagnosticCompleted: true };
}

/** ارزیابی پاسخ تمرین جاری و اعمال قوانین راهنمای ۳مرحله‌ای، خطای املایی و بازآموزی */
export function submitPracticeAnswer(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
  input: SubmitAnswerInput,
): GrammarSessionState {
  if (state.phase !== "practice") return state;
  const item = getCurrentPracticeItem(state, topic);
  if (!item) return state;

  const evalRes = evaluatePracticeAnswer({
    item,
    rawInput: input.rawInput,
    selectedOptionIndex: input.selectedOptionIndex,
    topicErrorRules: topic.errorTaxonomy,
  });

  if (evalRes.status === "correct") {
    const correctItemIds = state.correctItemIds.includes(item.id)
      ? state.correctItemIds
      : [...state.correctItemIds, item.id];
    const correctFormats = state.correctFormats.includes(item.format)
      ? state.correctFormats
      : [...state.correctFormats, item.format];
    return {
      ...state,
      correctItemIds,
      correctFormats,
      consecutiveErrorByCode: {},
      lastFeedback: buildCorrectFeedback(item, evalRes.matchedAnswer),
    };
  }

  if (evalRes.status === "spelling-mistake") {
    return { ...state, lastFeedback: buildSpellingFeedback(evalRes.matchedAnswer) };
  }

  const nextAttempts = state.currentAttempts + 1;
  const hintLevel = Math.min(3, nextAttempts) as HintLevel;
  let nextQueue = state.queue;
  let transferQueuedItemId: string | undefined;

  if (hintLevel === 3 && item.transferItemId && findPracticeItemById(topic, item.transferItemId)) {
    nextQueue = insertAfterIndex(nextQueue, state.currentIndex, [item.transferItemId]);
    transferQueuedItemId = item.transferItemId;
  }

  const rem = resolveRemediationTransition(
    state,
    topic,
    nextQueue,
    evalRes.status === "grammar-error" ? evalRes.errorCode : undefined,
  );

  return {
    ...state,
    phase: rem.phase,
    queue: rem.queue,
    currentAttempts: nextAttempts,
    consecutiveErrorByCode: rem.consecutiveErrorByCode,
    remediation: rem.remediation,
    lastFeedback: buildErrorFeedback(
      item, topic, evalRes.status, evalRes.errorCode,
      hintLevel, transferQueuedItemId, evalRes.detailFa,
    ),
  };
}

/** پایان مطالعهٔ کارت بازآموزی و ادامهٔ تمرین از اولین سؤال تقویتی تزریق‌شده */
export function acknowledgeRemediation(state: GrammarSessionState): GrammarSessionState {
  if (state.phase !== "remediation") return state;
  const nextIndex = Math.min(state.currentIndex + 1, Math.max(0, state.queue.length - 1));
  return {
    ...state,
    phase: "practice",
    currentIndex: nextIndex,
    currentAttempts: 0,
    lastFeedback: null,
    remediation: { ...state.remediation, activeErrorCode: null },
  };
}

/** حرکت به تمرین بعدی، ورود به چرخهٔ مورد ویژه، یا ثبت پایان در صورت تحقق کامل معیارها */
export function advancePracticeQueue(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
): GrammarSessionState {
  if (state.phase !== "practice") return state;
  const nextIndex = state.currentIndex + 1;
  if (nextIndex < state.queue.length) {
    return { ...state, currentIndex: nextIndex, currentAttempts: 0, lastFeedback: null };
  }

  const completion = checkCompletionCriteria(state, topic);
  if (completion.isComplete) {
    return { ...state, phase: "completed", currentAttempts: 0, lastFeedback: null };
  }
  if (getTopicSpecialCases(topic).length > 0 && !state.specialCase.passed) {
    return { ...state, phase: "special-case", currentAttempts: 0, lastFeedback: null };
  }

  const remainingIds = topic.items.map((i) => i.id).filter((id) => !state.correctItemIds.includes(id));
  if (remainingIds.length === 0) return state;
  return { ...state, queue: [...state.queue, ...remainingIds], currentIndex: nextIndex, currentAttempts: 0, lastFeedback: null };
}

/** ورود مستقیم به چرخهٔ مورد ویژه وقتی معیارهای پایه محقق شده‌اند */
export function enterSpecialCasePhase(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
): GrammarSessionState {
  if (state.phase !== "practice" || getTopicSpecialCases(topic).length === 0 || state.specialCase.passed) {
    return state;
  }
  return { ...state, phase: "special-case", currentAttempts: 0, lastFeedback: null };
}

/** ثبت اختیاری استدلال و اطمینان دانش‌آموز کاملاً مجزا از محاسبهٔ نمره و شرط پایان */
export function recordReasoningLog(
  state: GrammarSessionState,
  entry: ReasoningLogEntry,
): GrammarSessionState {
  const withoutOld = state.reasoningLogs.filter((log) => log.itemId !== entry.itemId);
  return { ...state, reasoningLogs: [...withoutOld, entry] };
}
