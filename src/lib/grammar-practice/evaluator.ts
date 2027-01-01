/**
 * موتور قطعی و قاعده‌محور بررسی پاسخ برای قالب‌های MCQ، جای‌خالی و مرتب‌سازی.
 * ترتیب قطعی: (۱) پاسخ درست ← (۲) خطای دستوری اختصاصی ← (۳) خطای املایی ← (۴) مسیر ایمن ابهام.
 */

import { diagnoseJamersakMismatch } from "./jamersak-order";
import {
  isLikelySpellingMistake,
  normalizeApostrophesAndSpaces,
  normalizePracticeInput,
} from "./normalizer";
import type {
  EvaluationResult,
  GrammarErrorRule,
  ItemErrorMatcher,
  PracticeFormat,
  PracticeItem,
} from "./types";

export interface EvaluatePracticeInput {
  item: PracticeItem;
  rawInput: string;
  selectedOptionIndex?: number;
  topicErrorRules?: readonly GrammarErrorRule[];
}

function findMatchingAccepted(
  normalizedInput: string, acceptedAnswers: readonly string[], format: PracticeFormat, caseSensitive = false,
): string | undefined {
  return acceptedAnswers.find((ans) => normalizePracticeInput(ans, format, caseSensitive) === normalizedInput);
}

function matchesRule(
  normalizedInput: string, cleanedRaw: string, format: PracticeFormat,
  exactWrong?: readonly string[], pattern?: RegExp, caseSensitive = false,
): boolean {
  if (exactWrong?.some((w) => normalizePracticeInput(w, format, caseSensitive) === normalizedInput)) {
    return true;
  }
  if (pattern) {
    pattern.lastIndex = 0;
    if (pattern.test(normalizedInput) || pattern.test(cleanedRaw)) return true;
  }
  return false;
}

function matchGrammarErrorCode(
  normalizedInput: string, cleanedRaw: string, format: PracticeFormat,
  itemRules?: readonly ItemErrorMatcher[], topicRules?: readonly GrammarErrorRule[], caseSensitive = false,
): string | undefined {
  if (itemRules) {
    for (const rule of itemRules) {
      if (matchesRule(normalizedInput, cleanedRaw, format, rule.exactWrong, rule.pattern, caseSensitive)) {
        return rule.errorCode;
      }
    }
  }
  if (topicRules) {
    for (const rule of topicRules) {
      if (matchesRule(normalizedInput, cleanedRaw, format, rule.exactWrong, rule.pattern, caseSensitive)) {
        return rule.code;
      }
    }
  }
  return undefined;
}

function evaluateMcqAnswer({
  item,
  rawInput,
  selectedOptionIndex,
  topicErrorRules,
}: EvaluatePracticeInput): EvaluationResult {
  const cs = Boolean(item.caseSensitive);
  const idx =
    selectedOptionIndex !== undefined &&
    item.options &&
    selectedOptionIndex >= 0 &&
    selectedOptionIndex < item.options.length
      ? selectedOptionIndex
      : item.options?.findIndex(
          (opt) => normalizePracticeInput(opt, "mcq", cs) === normalizePracticeInput(rawInput, "mcq", cs),
        );

  const chosenText = idx !== undefined && idx >= 0 && item.options ? item.options[idx]! : rawInput;
  const cleanedRaw = normalizeApostrophesAndSpaces(chosenText);
  const normalizedInput = normalizePracticeInput(chosenText, "mcq", cs);

  const matchedAnswer = findMatchingAccepted(normalizedInput, item.acceptedAnswers, "mcq", cs);
  if (matchedAnswer !== undefined) {
    return { status: "correct", matchedAnswer, normalizedInput };
  }

  if (idx !== undefined && idx >= 0 && item.optionErrorMap?.[idx]) {
    return { status: "grammar-error", errorCode: item.optionErrorMap[idx], normalizedInput };
  }

  const ruleCode = matchGrammarErrorCode(normalizedInput, cleanedRaw, "mcq", item.itemErrorRules, topicErrorRules, cs);
  if (ruleCode) return { status: "grammar-error", errorCode: ruleCode, normalizedInput };

  return { status: "ambiguous", normalizedInput };
}

/** بررسی قطعی پاسخ دانش‌آموز در هر سه قالب MCQ، جای‌خالی و مرتب‌سازی */
export function evaluatePracticeAnswer(input: EvaluatePracticeInput): EvaluationResult {
  const { item, rawInput, topicErrorRules } = input;
  if (item.format === "mcq") return evaluateMcqAnswer(input);

  const cs = Boolean(item.caseSensitive);
  const cleanedRaw = normalizeApostrophesAndSpaces(rawInput);
  const normalizedInput = normalizePracticeInput(rawInput, item.format, cs);
  if (!normalizedInput) return { status: "ambiguous", normalizedInput: "" };

  const matchedAnswer = findMatchingAccepted(normalizedInput, item.acceptedAnswers, item.format, cs);
  if (matchedAnswer !== undefined) {
    return { status: "correct", matchedAnswer, normalizedInput };
  }

  const errorCode = matchGrammarErrorCode(
    normalizedInput, cleanedRaw, item.format, item.itemErrorRules, topicErrorRules, cs,
  );
  if (errorCode) {
    const detailFa =
      item.format === "word-order" && errorCode === "l1g2-adjective-order-jamersak"
        ? diagnoseJamersakMismatch(cleanedRaw)
        : undefined;
    return detailFa
      ? { status: "grammar-error", errorCode, detailFa, normalizedInput }
      : { status: "grammar-error", errorCode, normalizedInput };
  }

  const spelling = isLikelySpellingMistake(normalizedInput, item.acceptedAnswers, item.format, cs);
  if (spelling.matched) {
    return {
      status: "spelling-mistake",
      matchedAnswer: spelling.closestAnswer,
      distance: spelling.distance,
      normalizedInput,
    };
  }

  return { status: "ambiguous", normalizedInput };
}

/** بازیابی تعریف کامل یک کد خطا از فهرست خطاهای مبحث */
export function findErrorRuleByCode(
  rules: readonly GrammarErrorRule[],
  code: string | undefined,
): GrammarErrorRule | undefined {
  if (!code) return undefined;
  return rules.find((r) => r.code === code);
}
