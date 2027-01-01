/**
 * مدل وضعیت نشست تمرین تطبیقی و توابع کمکی خالص برای انتخابگرها و معیار پایان.
 * بدون وابستگی به React، DOM یا localStorage.
 */

import type {
  ConfidenceLevel,
  EvaluationStatus,
  GrammarPracticeTopic,
  PracticeFormat,
  PracticeItem,
  SpecialCaseModule,
} from "./types";

export type SessionPhase =
  | "diagnostic"
  | "practice"
  | "remediation"
  | "special-case"
  | "completed";

export type HintLevel = 0 | 1 | 2 | 3;

export interface ReasoningLogEntry {
  itemId: string;
  selectedCueFa: string;
  confidence: ConfidenceLevel;
}

export interface AttemptFeedback {
  status: EvaluationStatus;
  hintLevel: HintLevel;
  canRetry: boolean;
  canAdvance: boolean;
  errorCode?: string;
  matchedAnswer?: string;
  messageFa: string;
  ruleSummaryFa?: string;
  revealedAnswerEn?: string;
  transferQueuedItemId?: string;
}

export interface SpecialCaseProgress {
  /** اندیس چرخهٔ فعال در آرایهٔ موارد ویژه (۰ برای تک‌چرخه‌ای و ۰..n-1 برای چندچرخه‌ای) */
  activeIndex: number;
  /** شناسه‌های چرخه‌های مورد ویژه که با موفقیت گذرانده شده‌اند */
  passedIds: readonly string[];
  /** گام‌های ۱ تا ۶: ۱=قاعده عمومی، ۲=شرط ویژه، ۳=مقایسه، ۴=تشخیص، ۵=راهنمایی، ۶=تثبیت */
  step: 1 | 2 | 3 | 4 | 5 | 6;
  diagnosticAttempts: number;
  consolidationIndex: number;
  consolidationPassedIds: readonly string[];
  lastFeedback: AttemptFeedback | null;
  passed: boolean;
}

export interface RemediationState {
  activeErrorCode: string | null;
  triggeredErrorCodes: readonly string[];
  injectedItemIds: readonly string[];
  sessionsCount: number;
}

export interface CompletionStatus {
  correctCount: number;
  requiredCorrect: number;
  distinctFormats: readonly PracticeFormat[];
  requiredFormats: number;
  specialCaseRequired: boolean;
  specialCasePassed: boolean;
  isBasePracticeMet: boolean;
  isComplete: boolean;
}

export interface GrammarSessionState {
  phase: SessionPhase;
  diagnosticAnswers: Readonly<Record<string, number>>;
  diagnosticCompleted: boolean;
  queue: readonly string[];
  currentIndex: number;
  currentAttempts: number;
  lastFeedback: AttemptFeedback | null;
  correctItemIds: readonly string[];
  correctFormats: readonly PracticeFormat[];
  consecutiveErrorByCode: Readonly<Record<string, number>>;
  remediation: RemediationState;
  specialCase: SpecialCaseProgress;
  reasoningLogs: readonly ReasoningLogEntry[];
}

/** بازگرداندن فهرست یکپارچهٔ چرخه‌های مورد ویژه (سازگار با specialCase و specialCases) */
export function getTopicSpecialCases(topic: GrammarPracticeTopic): readonly SpecialCaseModule[] {
  if (topic.specialCases && topic.specialCases.length > 0) return topic.specialCases;
  return topic.specialCase ? [topic.specialCase] : [];
}

/** بازگرداندن چرخهٔ مورد ویژهٔ فعال در نشست جاری */
export function getActiveSpecialCase(
  state: GrammarSessionState,
  topic: GrammarPracticeTopic,
): SpecialCaseModule | undefined {
  return getTopicSpecialCases(topic)[state.specialCase.activeIndex];
}

export function createInitialSessionState(topic: GrammarPracticeTopic): GrammarSessionState {
  const hasDiagnostic = topic.diagnosticItems.length > 0;
  const hasSpecialCases = getTopicSpecialCases(topic).length > 0;
  return {
    phase: hasDiagnostic ? "diagnostic" : "practice",
    diagnosticAnswers: {},
    diagnosticCompleted: !hasDiagnostic,
    queue: topic.items.map((item) => item.id),
    currentIndex: 0,
    currentAttempts: 0,
    lastFeedback: null,
    correctItemIds: [],
    correctFormats: [],
    consecutiveErrorByCode: {},
    remediation: { activeErrorCode: null, triggeredErrorCodes: [], injectedItemIds: [], sessionsCount: 0 },
    specialCase: {
      activeIndex: 0,
      passedIds: [],
      step: 1,
      diagnosticAttempts: 0,
      consolidationIndex: 0,
      consolidationPassedIds: [],
      lastFeedback: null,
      passed: !hasSpecialCases,
    },
    reasoningLogs: [],
  };
}

/** یافتن یک تمرین در تمام بانک‌های مبحث (اصلی، انتقالی، تقویتی و همهٔ موارد ویژه) */
export function findPracticeItemById(topic: GrammarPracticeTopic, itemId: string): PracticeItem | undefined {
  const direct =
    topic.items.find((i) => i.id === itemId) ??
    topic.transferItems.find((i) => i.id === itemId) ??
    topic.reinforcementItems.find((i) => i.id === itemId);
  if (direct) return direct;
  for (const sc of getTopicSpecialCases(topic)) {
    if (sc.diagnosticItem.id === itemId) return sc.diagnosticItem;
    const found = sc.consolidationItems.find((i) => i.id === itemId);
    if (found) return found;
  }
  return undefined;
}

export function getCurrentPracticeItem(state: GrammarSessionState, topic: GrammarPracticeTopic): PracticeItem | undefined {
  const itemId = state.queue[state.currentIndex];
  return itemId ? findPracticeItemById(topic, itemId) : undefined;
}

/** بررسی قطعی معیار پایان تمرین مبحث (کاملاً مستقل از استدلال و اطمینان) */
export function checkCompletionCriteria(state: GrammarSessionState, topic: GrammarPracticeTopic): CompletionStatus {
  const requiredCorrect = topic.completionRule.minCorrect;
  const requiredFormats = topic.completionRule.minDistinctFormats;
  const specialCaseRequired = getTopicSpecialCases(topic).length > 0 && topic.completionRule.requireSpecialCase;
  const correctCount = state.correctItemIds.length;
  const isBasePracticeMet = correctCount >= requiredCorrect && state.correctFormats.length >= requiredFormats;
  const specialCasePassed = !specialCaseRequired || state.specialCase.passed;

  return {
    correctCount,
    requiredCorrect,
    distinctFormats: state.correctFormats,
    requiredFormats,
    specialCaseRequired,
    specialCasePassed,
    isBasePracticeMet,
    isComplete: isBasePracticeMet && specialCasePassed,
  };
}
