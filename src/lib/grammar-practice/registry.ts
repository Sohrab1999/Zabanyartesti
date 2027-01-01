/**
 * رجیستری سراسری مباحث دارای تمرین تطبیقی و قاعده‌محور گرامر.
 * کلید استاندارد: `${bookId}:${lessonId}` (قابل‌توسعه برای کل ۷۹ مبحث بدون تغییر موتور).
 */

import type { GrammarPracticeTopic } from "./types";
import { GRADE_7_TOPICS } from "./topics/grade-7-topics";
import { GRADE_8_TOPICS } from "./topics/grade-8-topics";
import { GRADE_9_TOPICS } from "./topics/grade-9-topics";
import { GRADE_11_TOPICS } from "./topics/grade-11-topics";
import { GRADE_12_TOPICS } from "./topics/grade-12-topics";
import { VISION_ONE_TOPICS } from "./topics/vision-one-topics";
import { SUPPLEMENTARY_TOPICS } from "./topics/supplementary-topics";

const TOPICS: readonly GrammarPracticeTopic[] = [
  ...GRADE_7_TOPICS,
  ...GRADE_8_TOPICS,
  ...GRADE_9_TOPICS,
  ...VISION_ONE_TOPICS,
  ...GRADE_11_TOPICS,
  ...GRADE_12_TOPICS,
  ...SUPPLEMENTARY_TOPICS,
];

const TOPIC_REGISTRY = new Map<string, GrammarPracticeTopic>(
  TOPICS.map((topic) => [`${topic.bookId}:${topic.lessonId}`, topic]),
);

export function makePracticeTopicKey(bookId: string, lessonId: string): string {
  return `${bookId}:${lessonId}`;
}

/** بازیابی مبحث تمرین قاعده‌محور بر اساس شناسهٔ کتاب و مبحث */
export function getGrammarPracticeTopic(
  bookId: string,
  lessonId: string,
): GrammarPracticeTopic | undefined {
  return TOPIC_REGISTRY.get(makePracticeTopicKey(bookId, lessonId));
}

/** بررسی وجود تمرین اختصاصی ثبت‌شده برای جلوگیری از نمایش تست‌های نامرتبط */
export function hasGrammarPracticeTopic(bookId: string, lessonId: string): boolean {
  return TOPIC_REGISTRY.has(makePracticeTopicKey(bookId, lessonId));
}

/** فهرست کلیدهای مباحث ثبت‌شده در رجیستری */
export function listRegisteredPracticeTopicKeys(): readonly string[] {
  return Array.from(TOPIC_REGISTRY.keys());
}
