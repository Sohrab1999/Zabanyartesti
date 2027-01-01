/** تجمیع مباحث تمرین تطبیقی پایه هفتم (Prospect 1 — `grade-7`) برای ثبت کتاب‌محور در رجیستری. */
import type { GrammarPracticeTopic } from "../types";
import { G7_0_1_TOPIC } from "./g7-0-1";
import { G7_0_2_TOPIC } from "./g7-0-2";
import { G7_0_3_TOPIC } from "./g7-0-3";
import { G7_1_1_TOPIC } from "./g7-1-1";
import { G7_1_2_TOPIC } from "./g7-1-2";
import { G7_1_3_TOPIC } from "./g7-1-3";
import { GRADE_7_PART2_TOPICS } from "./grade-7-topics-part2";

export const GRADE_7_TOPICS: readonly GrammarPracticeTopic[] = [
  G7_0_1_TOPIC, G7_0_2_TOPIC, G7_0_3_TOPIC,
  G7_1_1_TOPIC, G7_1_2_TOPIC, G7_1_3_TOPIC,
  ...GRADE_7_PART2_TOPICS,
];
