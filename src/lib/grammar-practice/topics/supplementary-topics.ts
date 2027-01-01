/**
 * تجمیع مباحث تمرین تطبیقی کتاب‌های مکمل داستان کوتاه (`hill-intro`, `hill-elem`, `hill-inter`, `hill-adv`).
 * هر مبحث داستانی برای هر چهار جلد ثبت می‌شود تا در تمام سطوح Steps فعال باشد.
 */

import type { GrammarPracticeTopic } from "../types";
import { COLLOC_G_1_TOPIC } from "./colloc-g-1";
import { COLLOC_G_2_TOPIC } from "./colloc-g-2";
import { COLLOC_G_3_TOPIC } from "./colloc-g-3";
import { STORY_G_1_TOPIC } from "./story-g-1";
import { STORY_G_2_TOPIC } from "./story-g-2";
import { STORY_G_3_TOPIC } from "./story-g-3";

export const STORY_BOOK_IDS = ["hill-intro", "hill-elem", "hill-inter", "hill-adv"] as const;

const STORY_BASE_TOPICS: readonly GrammarPracticeTopic[] = [STORY_G_1_TOPIC, STORY_G_2_TOPIC, STORY_G_3_TOPIC];
const COLLOC_TOPICS: readonly GrammarPracticeTopic[] = [COLLOC_G_1_TOPIC, COLLOC_G_2_TOPIC, COLLOC_G_3_TOPIC];

export const SUPPLEMENTARY_TOPICS: readonly GrammarPracticeTopic[] = [
  ...STORY_BOOK_IDS.flatMap((bookId) => STORY_BASE_TOPICS.map((topic) => ({ ...topic, bookId }))),
  ...COLLOC_TOPICS,
];
