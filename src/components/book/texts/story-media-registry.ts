import type { StoryMediaMeta } from "./story-media";
import { HILL_ADV_STORY_MEDIA } from "./story-media/hill-adv";
import { HILL_ELEM_STORY_MEDIA } from "./story-media/hill-elem";
import { HILL_INTER_STORY_MEDIA } from "./story-media/hill-inter";
import { HILL_INTRO_STORY_MEDIA } from "./story-media/hill-intro";

export const STORY_MEDIA_BY_ID: Readonly<Record<string, StoryMediaMeta>> = {
  ...HILL_ADV_STORY_MEDIA,
  ...HILL_INTER_STORY_MEDIA,
  ...HILL_ELEM_STORY_MEDIA,
  ...HILL_INTRO_STORY_MEDIA,
};
