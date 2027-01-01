import type { StoryMediaMeta } from "../../story-media";
import { HILL_INTER_MEDIA_PART_01 } from "./part-01";
import { HILL_INTER_MEDIA_PART_02 } from "./part-02";
import { HILL_INTER_MEDIA_PART_03 } from "./part-03";
import { HILL_INTER_MEDIA_PART_04 } from "./part-04";
import { HILL_INTER_MEDIA_PART_05 } from "./part-05";
import { HILL_INTER_MEDIA_PART_06 } from "./part-06";
import { HILL_INTER_MEDIA_PART_07 } from "./part-07";
import { HILL_INTER_MEDIA_PART_08 } from "./part-08";
import { HILL_INTER_MEDIA_PART_09 } from "./part-09";

export const HILL_INTER_STORY_MEDIA: Readonly<Record<string, StoryMediaMeta>> = {
  ...HILL_INTER_MEDIA_PART_01,
  ...HILL_INTER_MEDIA_PART_02,
  ...HILL_INTER_MEDIA_PART_03,
  ...HILL_INTER_MEDIA_PART_04,
  ...HILL_INTER_MEDIA_PART_05,
  ...HILL_INTER_MEDIA_PART_06,
  ...HILL_INTER_MEDIA_PART_07,
  ...HILL_INTER_MEDIA_PART_08,
  ...HILL_INTER_MEDIA_PART_09,
};
