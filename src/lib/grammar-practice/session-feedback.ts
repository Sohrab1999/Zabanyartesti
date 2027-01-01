/**
 * سازنده‌های خالص بازخورد آموزشی و منطق تزریق صف (انتقالی و بازآموزی).
 * بدون وابستگی به React، DOM یا وضعیت بیرونی.
 */

import { findErrorRuleByCode } from "./evaluator";
import type {
  AttemptFeedback,
  GrammarSessionState,
  HintLevel,
  RemediationState,
} from "./session-types";
import type { GrammarPracticeTopic, PracticeItem } from "./types";

/** درج شناسه‌های تازه بلافاصله پس از اندیس فعلی بدون تکرار در ادامهٔ صف */
export function insertAfterIndex(
  queue: readonly string[],
  index: number,
  newIds: readonly string[],
): readonly string[] {
  const upcoming = queue.slice(index + 1);
  const uniqueNew = newIds.filter((id) => !upcoming.includes(id));
  if (uniqueNew.length === 0) return queue;
  return [...queue.slice(0, index + 1), ...uniqueNew, ...upcoming];
}

export function buildCorrectFeedback(
  item: PracticeItem,
  matchedAnswer?: string,
): AttemptFeedback {
  return {
    status: "correct",
    hintLevel: 0,
    canRetry: false,
    canAdvance: true,
    matchedAnswer,
    messageFa: `آفرین! ${item.correctReasonFa}`,
  };
}

export function buildSpellingFeedback(matchedAnswer?: string): AttemptFeedback {
  return {
    status: "spelling-mistake",
    hintLevel: 0,
    canRetry: true,
    canAdvance: false,
    matchedAnswer,
    messageFa:
      "از نظر دستوری نزدیک هستید؛ فقط یک خطای املایی کوچک وجود دارد. بدون کسر امتیاز دوباره اصلاح کنید.",
  };
}

export function buildErrorFeedback(
  item: PracticeItem,
  topic: GrammarPracticeTopic,
  status: "grammar-error" | "ambiguous",
  errorCode: string | undefined,
  hintLevel: HintLevel,
  transferQueuedItemId?: string,
  detailFa?: string,
): AttemptFeedback {
  const rule = findErrorRuleByCode(topic.errorTaxonomy, errorCode);
  const revealedAnswerEn = hintLevel === 3 ? item.acceptedAnswers[0] : undefined;

  let messageFa = topic.ambiguousFallbackFa;
  if (status === "grammar-error" && rule) {
    messageFa =
      hintLevel === 1
        ? rule.hints.hint1Fa
        : hintLevel === 2
          ? rule.hints.hint2Fa
          : rule.hints.finalAnswerFa;
  } else if (hintLevel === 2 && item.cueHighlight) {
    messageFa = `به نشانهٔ «${item.cueHighlight}» در جمله دقت کنید و پاسخ را دوباره بررسی کنید.`;
  } else if (hintLevel === 3) {
    messageFa = `پاسخ درست «${item.acceptedAnswers[0] ?? ""}» است. ${item.correctReasonFa}`;
  }
  if (status === "grammar-error" && detailFa && (hintLevel === 1 || hintLevel === 2)) {
    messageFa = `${messageFa} ${detailFa}`;
  }

  return {
    status,
    hintLevel,
    canRetry: hintLevel < 3,
    canAdvance: hintLevel === 3,
    errorCode,
    messageFa,
    ruleSummaryFa: rule?.hints.ruleSummaryFa ?? item.correctReasonFa,
    revealedAnswerEn,
    transferQueuedItemId,
  };
}

export interface RemediationResolution {
  phase: GrammarSessionState["phase"];
  queue: readonly string[];
  consecutiveErrorByCode: Readonly<Record<string, number>>;
  remediation: RemediationState;
}

/** محاسبهٔ شمارندهٔ خطاهای پیاپی و فعال‌سازی چرخهٔ بازآموزی در صورت رسیدن به آستانه */
export function resolveRemediationTransition(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
  queue: readonly string[],
  errorCode: string | undefined,
): RemediationResolution {
  if (!errorCode) {
    return { phase: "practice", queue, consecutiveErrorByCode: {}, remediation: state.remediation };
  }

  const streak = (state.consecutiveErrorByCode[errorCode] ?? 0) + 1;
  const threshold = Math.max(2, topic.remediation.triggerAfterConsecutive);
  if (streak < threshold) {
    return {
      phase: "practice",
      queue,
      consecutiveErrorByCode: { [errorCode]: streak },
      remediation: state.remediation,
    };
  }

  const reinforceIds = topic.remediation.reinforcementItemIds.slice(0, 2);
  const nextQueue = insertAfterIndex(queue, state.currentIndex, reinforceIds);
  const triggered = state.remediation.triggeredErrorCodes.includes(errorCode)
    ? state.remediation.triggeredErrorCodes
    : [...state.remediation.triggeredErrorCodes, errorCode];

  return {
    phase: "remediation",
    queue: nextQueue,
    consecutiveErrorByCode: {},
    remediation: {
      activeErrorCode: errorCode,
      triggeredErrorCodes: triggered,
      injectedItemIds: reinforceIds,
      sessionsCount: state.remediation.sessionsCount + 1,
    },
  };
}
