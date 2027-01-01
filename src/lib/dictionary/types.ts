/**
 * مدل دادهٔ استاندارد «مدخل دیکشنری جامع» (Universal Dictionary Engine — فاز ۲-۱).
 * خروجی یکپارچهٔ دیکشنری فارغ از کتاب فعال برای بانک آفلاین ۱۱ کتاب، Word Atlas و سرویس تکمیلی.
 */

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

/** لحن و حوزهٔ کاربرد واژه یا معنی (فاز ۲ — غنی‌سازی ساختار زبانی) */
export type DictRegister = "formal" | "informal" | "spoken" | "academic" | "uk" | "us";

/** وضعیت شمارش‌پذیری اسم در انگلیسی (قابل‌شمارش، غیرقابل‌شمارش یا دوگانه) */
export type DictCountability = "C" | "U" | "C/U";

export interface DictSenseExample {
  en: string;
  fa?: string;
  /** منبع واقعی مثال (مثلاً ریدینگ درس ۱ کتاب درسی) */
  sourceLabel?: string;
}

export interface DictSense {
  pos: string;
  meaningFa: string;
  definitionEn: string;
  examples: DictSenseExample[];
  /** توضیح کوتاه بافت برای واژه‌های چندمعنایی (مثلاً «در مقام فعل») */
  contextHintFa?: string;
  /** وضعیت شمارش‌پذیری برای اسم‌ها (C / U / C/U) */
  countability?: DictCountability;
  /** لحن یا کاربرد (رسمی، محاوره‌ای، آکادمیک، ...) */
  register?: DictRegister;
  /** معادل فارسی رایج و طبیعی در کنار معادل کتابی */
  naturalFa?: string;
  /** الگوی گرامری و حرف اضافه (مثل depend on + sth) */
  pattern?: string;
  /** توضیح تفاوت مترادف‌های نزدیک یا نکتهٔ کاربردی */
  usageNoteFa?: string;
  /** هشدار خطای رایج فارسی‌زبانان */
  commonMistakeFa?: string;
}

export interface CollocationItem {
  phrase: string;
  meaningFa?: string;
}

export interface RelatedPhraseItem {
  phrase: string;
  meaningFa: string;
  pos?: string;
  kind: "phrasal" | "compound";
}

export interface WordFamilyItem {
  word: string;
  pos?: string;
  meaningFa?: string;
}

export interface IrregularVerbForms {
  base: string;
  past: string;
  participle: string;
  meaningFa: string;
}

export interface BookWordOccurrence {
  bookId: string;
  bookTitle: string;
  gradeLabel: string;
  lessonLabel: string;
  meaningFa: string;
  pos?: string;
}

export interface UniversalDictEntry {
  headword: string;
  phoneticUk?: string;
  phoneticUs?: string;
  cefr?: CefrLevel;
  topic?: string;
  senses: DictSense[];
  synonyms: string[];
  antonyms: string[];
  /** معنی فارسی کوتاه مترادف‌ها (فقط از بانک واقعی ۱۱ کتاب) */
  synonymGlosses?: Record<string, string>;
  /** معنی فارسی کوتاه متضادها (فقط از بانک واقعی ۱۱ کتاب) */
  antonymGlosses?: Record<string, string>;
  collocations: CollocationItem[];
  /** افعال عبارتی و ترکیب‌های چندکلمه‌ای مرتبط از بانک ۱۱ کتاب */
  relatedPhrases?: RelatedPhraseItem[];
  wordFamily: WordFamilyItem[];
  irregularForms?: IrregularVerbForms;
  bookOccurrences: BookWordOccurrence[];
  /** آدرس تصویر WebP از Word Atlas — بدون نمایش برچسب منبع در UI اصلی طبق قاعده O4 */
  imageUrl?: string;
  thumbUrl?: string;
  source?: "local" | "hybrid" | "ai";
}

export type DictSuggestionEntryKind = "word" | "phrase" | "collocation";

export interface DictSuggestionItem {
  headword: string;
  meaningFa: string;
  pos?: string;
  phonetic?: string;
  cefr?: CefrLevel;
  thumbUrl?: string;
  matchKind: "exact" | "prefix" | "persian" | "fuzzy";
  entryKind?: DictSuggestionEntryKind;
}
