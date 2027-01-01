import type { StoryMediaMeta } from "../../story-media";
import { HILL_ELEM_MEDIA_PART_01 } from "./part-01";
import { HILL_ELEM_MEDIA_PART_02 } from "./part-02";
import { HILL_ELEM_MEDIA_PART_03 } from "./part-03";
import { HILL_ELEM_MEDIA_PART_04 } from "./part-04";
import { HILL_ELEM_MEDIA_PART_05 } from "./part-05";
import { HILL_ELEM_MEDIA_PART_06 } from "./part-06";
import { HILL_ELEM_MEDIA_PART_07 } from "./part-07";

export const HILL_ELEM_STORY_MEDIA: Readonly<Record<string, StoryMediaMeta>> = {
  ...HILL_ELEM_MEDIA_PART_01,
  ...HILL_ELEM_MEDIA_PART_02,
  ...HILL_ELEM_MEDIA_PART_03,
  ...HILL_ELEM_MEDIA_PART_04,
  ...HILL_ELEM_MEDIA_PART_05,
  ...HILL_ELEM_MEDIA_PART_06,
  ...HILL_ELEM_MEDIA_PART_07,
};
