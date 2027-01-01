import type { CefrLevel, CollocationItem, WordFamilyItem } from "../dictionary/types";

/**
 * مانیفست متادیتای Word Atlas، برچسب‌های موضوعی فارسی و بانک روابط واژگانی منتخب (فاز ۲-۲).
 * توجه (تصمیم مالک O4): این ماژول صرفاً زیرساخت داده است و هیچ برچسب منبعی در UI اصلی رندر نمی‌کند.
 */

export const WORD_ATLAS_CDN_BASE =
  "https://raw.githubusercontent.com/designfuchen/word-atlas/main/public/atlas";

export const ATLAS_CEFR_LEVELS: readonly CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const ATLAS_TOPIC_KEYS = [
  "education", "work", "technology", "science", "environment",
  "health", "society", "government", "economy", "media",
  "arts", "travel", "city", "nature", "daily",
  "emotion", "thinking", "sport", "history",
] as const;

export const ATLAS_TOPIC_LABELS_FA: Record<string, string> = {
  education: "آموزش و یادگیری",
  work: "شغل و حرفه",
  technology: "فناوری",
  science: "علوم و دانش",
  environment: "محیط‌زیست",
  health: "سلامت و پزشکی",
  society: "جامعه و فرهنگ",
  government: "قانون و مدیریت",
  economy: "اقتصاد",
  media: "رسانه و ارتباطات",
  arts: "هنر و ادبیات",
  travel: "سفر و گردشگری",
  city: "شهر و مکان‌ها",
  nature: "طبیعت و جانوران",
  daily: "زندگی روزمره",
  emotion: "احساسات و اخلاق",
  thinking: "تفکر و شناخت",
  sport: "ورزش و تندرستی",
  history: "تاریخ و تمدن",
};

export const SPECIAL_SLUG_EXCEPTIONS: Record<string, string> = {
  "zip code": "zipcode",
  "living quarters": "living-quarter",
  salutation: "salution",
};

/** نگاشت واژگان مشتق یا خاص کتاب‌های درسی به نزدیک‌ترین شناسهٔ تصویردار در Word Atlas */
export const LEMMA_TO_ATLAS_SLUG: Record<string, string> = {
  endangered: "danger",
  natural: "nature",
  injured: "injure",
  hunter: "hunt",
  traveler: "travel",
  traveller: "travel",
  scientist: "scientist",
  scientific: "science",
  observatory: "telescope",
  microscopic: "microscope",
  healthy: "healthy",
  unhealthy: "healthy",
  pollution: "pollute",
  energetic: "energy",
  renewable: "energy",
  historical: "history",
  cultural: "culture",
  traditional: "tradition",
  protective: "protect",
  protection: "protect",
  creation: "create",
  creator: "create",
  invention: "invent",
  inventor: "invent",
  tiger: "tiger",
};

export interface CuratedWordRelation {
  atlasSlug?: string;
  cefr: CefrLevel;
  topic: string;
  uk?: string;
  us?: string;
  synonyms: string[];
  antonyms: string[];
  wordFamily: WordFamilyItem[];
  collocations?: CollocationItem[];
}

export const CURATED_WORD_RELATIONS: Record<string, CuratedWordRelation> = {
  protect: {
    atlasSlug: "protect", cefr: "A2", topic: "environment", uk: "/prəˈtekt/", us: "/prəˈtekt/",
    synonyms: ["save", "guard", "defend", "preserve", "shield"],
    antonyms: ["harm", "destroy", "endanger", "attack"],
    wordFamily: [
      { word: "protection", pos: "n.", meaningFa: "محافظت، حمایت" },
      { word: "protective", pos: "adj.", meaningFa: "محافظتی" },
      { word: "protector", pos: "n.", meaningFa: "محافظ" },
    ],
    collocations: [
      { phrase: "protect from danger", meaningFa: "محافظت در برابر خطر" },
      { phrase: "protect nature", meaningFa: "حفاظت از طبیعت" },
    ],
  },
  endangered: {
    atlasSlug: "danger", cefr: "B1", topic: "environment", uk: "/ɪnˈdeɪndʒəd/", us: "/ɪnˈdeɪndʒərd/",
    synonyms: ["threatened", "at risk", "vulnerable"],
    antonyms: ["safe", "protected", "secure"],
    wordFamily: [
      { word: "danger", pos: "n.", meaningFa: "خطر" },
      { word: "dangerous", pos: "adj.", meaningFa: "خطرناک" },
      { word: "endanger", pos: "v.", meaningFa: "به خطر انداختن" },
    ],
    collocations: [{ phrase: "endangered animals", meaningFa: "حیوانات در خطر انقراض" }],
  },
  nature: {
    atlasSlug: "nature", cefr: "A2", topic: "nature", uk: "/ˈneɪtʃə/", us: "/ˈneɪtʃər/",
    synonyms: ["wildlife", "environment", "natural world"],
    antonyms: ["industry", "artificiality"],
    wordFamily: [
      { word: "natural", pos: "adj.", meaningFa: "طبیعی" },
      { word: "naturally", adv: "adv.", pos: "adv.", meaningFa: "به‌طور طبیعی" } as WordFamilyItem,
    ],
    collocations: [{ phrase: "Museum of Nature", meaningFa: "موزهٔ طبیعت" }],
  },
  forest: {
    atlasSlug: "forest", cefr: "A2", topic: "nature", uk: "/ˈfɒrɪst/", us: "/ˈfɔːrɪst/",
    synonyms: ["woods", "jungle", "woodland"],
    antonyms: ["desert"],
    wordFamily: [{ word: "deforestation", pos: "n.", meaningFa: "جنگل‌زدایی" }],
    collocations: [{ phrase: "tropical forest", meaningFa: "جنگل بارانی/استوایی" }],
  },
  future: {
    atlasSlug: "future", cefr: "A2", topic: "thinking", uk: "/ˈfjuːtʃə/", us: "/ˈfjuːtʃər/",
    synonyms: ["tomorrow", "upcoming", "prospect"],
    antonyms: ["past", "history"],
    wordFamily: [{ word: "futuristic", pos: "adj.", meaningFa: "آینده‌نگرانه" }],
    collocations: [{ phrase: "in the future", meaningFa: "در آینده" }],
  },
  healthy: {
    atlasSlug: "healthy", cefr: "A1", topic: "health", uk: "/ˈhelθi/", us: "/ˈhelθi/",
    synonyms: ["fit", "well", "strong", "wholesome"],
    antonyms: ["sick", "ill", "unhealthy", "weak"],
    wordFamily: [
      { word: "health", pos: "n.", meaningFa: "سلامتی" },
      { word: "unhealthy", pos: "adj.", meaningFa: "ناسالم" },
    ],
    collocations: [{ phrase: "healthy lifestyle", meaningFa: "سبک زندگی سالم" }],
  },
};
