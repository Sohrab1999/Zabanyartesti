export type StoryBookId = "hill-adv" | "hill-inter" | "hill-elem" | "hill-intro";

export interface StoryStylePalette {
  bookId: StoryBookId;
  seriesTitleFa: string;
  mediumFa: string;
  paletteLabelFa: string;
  swatches: readonly [string, string, string, string];
  promptStyleLine: string;
  sceneCadenceFa: string;
}

export const STORY_BOOK_PALETTES: Readonly<Record<StoryBookId, StoryStylePalette>> = {
  "hill-adv": {
    bookId: "hill-adv",
    seriesTitleFa: "Advanced Steps",
    mediumFa: "آبرنگ و جوهر کلاسیک بریتانیایی",
    paletteLabelFa: "سپیا، سبز مریم‌گلی، اخرایی و آجری",
    swatches: ["#5E5343", "#6F8A73", "#C5974E", "#A65B46"],
    promptStyleLine:
      "Classic British storybook editorial illustration in delicate dip-pen ink and warm watercolor wash on cream textured paper. Palette: warm sepia, sage green, muted ochre, slate gray, brick red accents.",
    sceneCadenceFa: "۱ جلد مجله‌ای + ۱ تا ۳ صحنهٔ کلیدی به ازای هر داستان",
  },
  "hill-inter": {
    bookId: "hill-inter",
    seriesTitleFa: "Intermediate Steps",
    mediumFa: "گواش ملایم و مداد رنگی روایت‌محور",
    paletteLabelFa: "آبی دودی، کرم گرم، زیتونی و کهربایی",
    swatches: ["#4A6478", "#E6D9BE", "#6E7D54", "#C98942"],
    promptStyleLine:
      "Warm mid-century editorial storybook illustration in fine charcoal pencil and soft matte gouache wash on warm cream paper. Palette: slate blue, warm cream, olive green, amber gold.",
    sceneCadenceFa: "۱ جلد مجله‌ای + ۱ صحنهٔ اوج داستان",
  },
  "hill-elem": {
    bookId: "hill-elem",
    seriesTitleFa: "Elementary Steps",
    mediumFa: "آبرنگ شفاف و خطوط جوهری ساده",
    paletteLabelFa: "فیروزه‌ای کم‌رنگ، خردلی ملایم، مرجانی و کرم",
    swatches: ["#4F9390", "#D9A94B", "#D16D5B", "#F5ECDA"],
    promptStyleLine:
      "Light friendly European picture-book illustration in crisp rounded ink outlines and airy transparent watercolor wash on warm ivory paper. Palette: soft teal, gentle mustard, muted coral, cream.",
    sceneCadenceFa: "۱ جلد مجله‌ای + ۱ صحنهٔ طنز پایانی",
  },
  "hill-intro": {
    bookId: "hill-intro",
    seriesTitleFa: "Introductory Steps",
    mediumFa: "تصویرسازی کتاب کودک کلاسیک با پاستل روشن",
    paletteLabelFa: "آبی آسمانی، سبز برگ، گلبهی و کاغذ عاجی",
    swatches: ["#5C93B8", "#76A368", "#DE8A6B", "#FAF4E6"],
    promptStyleLine:
      "Gentle clear beginner storybook illustration in soft ink lines and bright pastel watercolor wash on clean ivory paper with simple uncluttered compositions. Palette: sky blue, leaf green, warm peach, ivory.",
    sceneCadenceFa: "۱ جلد مجله‌ای روشن و خلوت برای تمرکز روی جملات کوتاه",
  },
};

const STORY_BOOK_IDS: readonly StoryBookId[] = ["hill-adv", "hill-inter", "hill-elem", "hill-intro"];

export function extractStoryBookId(idOrBookId: string): StoryBookId | undefined {
  for (const bookId of STORY_BOOK_IDS) {
    if (idOrBookId === bookId || idOrBookId.startsWith(`${bookId}-`)) {
      return bookId;
    }
  }
  return undefined;
}

/**
 * Only the four Steps to Understanding storybooks receive editorial illustrations.
 * School textbooks (grades 7-12, vision-one) and collocations remain text-first.
 */
export function isStoryIllustrationEligible(idOrBookId: string): boolean {
  return extractStoryBookId(idOrBookId) !== undefined;
}

export function getStoryBookPalette(idOrBookId: string): StoryStylePalette | undefined {
  const bookId = extractStoryBookId(idOrBookId);
  return bookId ? STORY_BOOK_PALETTES[bookId] : undefined;
}
