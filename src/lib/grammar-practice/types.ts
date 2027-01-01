/**
 * مدل دادهٔ خالص و مشترک برای موتور تمرین، خطایابی و بازخورد قاعده‌محور گرامر.
 * بدون هیچ وابستگی به React، DOM یا localStorage (قابل‌استفاده برای کل ۷۹ مبحث).
 */

export type PracticeOrigin = "textbook" | "supplementary";
export type PracticeDifficulty = "easy" | "medium" | "hard";
export type PracticeFormat = "mcq" | "fill-blank" | "word-order";
export type ConfidenceLevel = "high" | "medium" | "low";
export type EvaluationStatus =
  | "correct"
  | "grammar-error"
  | "spelling-mistake"
  | "ambiguous";

export interface ErrorHintLadder {
  /** پلهٔ ۱: اشارهٔ کوتاه به قاعده بدون لو دادن پاسخ */
  hint1Fa: string;
  /** پلهٔ ۲: اشارهٔ دقیق به نشانهٔ کلیدی جمله همراه با فرصت اصلاح */
  hint2Fa: string;
  /** پلهٔ ۳ (نهایی): نمایش پاسخ درست و توضیح فشردهٔ قاعده */
  finalAnswerFa: string;
  /** خلاصهٔ تک‌خطی قاعده برای نمایش در بازآموزی یا مرور */
  ruleSummaryFa: string;
}

export interface GrammarErrorRule {
  code: string;
  titleFa: string;
  signalFa: string;
  hints: ErrorHintLadder;
  pattern?: RegExp;
  exactWrong?: readonly string[];
}

export interface ItemErrorMatcher {
  errorCode: string;
  pattern?: RegExp;
  exactWrong?: readonly string[];
}

export interface DiagnosticItem {
  id: string;
  promptFa: string;
  promptEn?: string;
  options: readonly string[];
  correctIndex: number;
  explanationFa: string;
}

export interface TopicExample {
  en: string;
  fa: string;
  origin: PracticeOrigin;
  noteFa?: string;
}

export interface PracticeItem {
  id: string;
  difficulty: PracticeDifficulty;
  format: PracticeFormat;
  origin: PracticeOrigin;
  promptEn: string;
  promptFa?: string;
  cueHighlight?: string;
  options?: readonly string[];
  wordBank?: readonly string[];
  acceptedAnswers: readonly string[];
  optionErrorMap?: Readonly<Record<number, string>>;
  itemErrorRules?: readonly ItemErrorMatcher[];
  transferItemId?: string;
  reasoningQuestionFa?: string;
  reasoningChoicesFa?: readonly string[];
  /** حساسیت به بزرگی و کوچکی حروف (پیش‌فرض false؛ فعال فقط در تمرین‌های بزرگ‌نویسی) */
  caseSensitive?: boolean;
  correctReasonFa: string;
  fullSentenceEn: string;
}

import type {
  CompletionRule,
  RemediationPack,
  RetrievalPromptConfig,
  SpecialCaseModule,
} from "./module-types";

export * from "./module-types";

export interface EvaluationResult {
  status: EvaluationStatus;
  matchedAnswer?: string;
  errorCode?: string;
  detailFa?: string;
  normalizedInput: string;
  distance?: number;
}

export interface GrammarPracticeTopic {
  bookId: string;
  lessonId: string;
  lessonNumber: number;
  titleFa: string;
  titleEn: string;
  prerequisites: readonly { id: string; labelFa: string }[];
  ambiguousFallbackFa: string;
  diagnosticItems: readonly DiagnosticItem[];
  examples: readonly TopicExample[];
  errorTaxonomy: readonly GrammarErrorRule[];
  specialCase?: SpecialCaseModule;
  specialCases?: readonly SpecialCaseModule[];
  remediation: RemediationPack;
  items: readonly PracticeItem[];
  transferItems: readonly PracticeItem[];
  reinforcementItems: readonly PracticeItem[];
  retrievalPrompt: RetrievalPromptConfig;
  completionRule: CompletionRule;
}
