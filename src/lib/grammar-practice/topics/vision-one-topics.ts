/**
 * تجمیع ۱۱ مبحث کامل پایه دهم (Vision 1) برای ثبت کتاب‌محور و مقیاس‌پذیر در رجیستری.
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L1_G1_TOPIC } from "./v1-l1-g1";
import { V1_L1_G2_TOPIC } from "./v1-l1-g2";
import { V1_L2_G1_TOPIC } from "./v1-l2-g1";
import { V1_L3_G1_TOPIC } from "./v1-l3-g1";
import { V1_L3_G2_TOPIC } from "./v1-l3-g2";
import { V1_L3_G3_TOPIC } from "./v1-l3-g3";
import { V1_L4_G1_TOPIC } from "./v1-l4-g1";
import { V1_L4_G2_TOPIC } from "./v1-l4-g2";
import { V1_L4_G3_TOPIC } from "./v1-l4-g3";
import { V1_R1_TOPIC } from "./v1-r1";
import { V1_R2_TOPIC } from "./v1-r2";

export const VISION_ONE_TOPICS: readonly GrammarPracticeTopic[] = [
  V1_R1_TOPIC, V1_R2_TOPIC, V1_L1_G1_TOPIC, V1_L1_G2_TOPIC, V1_L2_G1_TOPIC,
  V1_L3_G1_TOPIC, V1_L3_G2_TOPIC, V1_L3_G3_TOPIC, V1_L4_G1_TOPIC, V1_L4_G2_TOPIC, V1_L4_G3_TOPIC,
];
