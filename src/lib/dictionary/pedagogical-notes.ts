import { posFamilyOf } from "./local-aggregator-suggest";
import { PEDAGOGICAL_LEXICON, type PedagogicalNote } from "./pedagogical-lexicon";
import { PEDAGOGICAL_LEXICON_EXT } from "./pedagogical-lexicon-ext";
import type { DictCountability, DictRegister, UniversalDictEntry } from "./types";

export { PEDAGOGICAL_LEXICON, type PedagogicalNote };

const ALL_PEDAGOGICAL_NOTES: Readonly<Record<string, PedagogicalNote>> = {
  ...PEDAGOGICAL_LEXICON_EXT,
  ...PEDAGOGICAL_LEXICON,
};

const POS_CONTEXT_FA: Record<string, string> = {
  n: "در مقام اسم",
  v: "در مقام فعل",
  adj: "در مقام صفت",
  adv: "در مقام قید",
  prep: "در مقام حرف اضافه",
  conj: "در مقام حرف ربط",
  pron: "در مقام ضمیر",
  int: "در مقام حرف ندا",
  phr: "در قالب عبارت",
};

const REGISTER_LABEL_FA: Record<DictRegister, string> = {
  formal: "رسمی",
  informal: "غیررسمی",
  spoken: "محاوره‌ای",
  academic: "آکادمیک",
  uk: "بریتیش",
  us: "امریکن",
};

const COUNTABILITY_LABEL_FA: Record<DictCountability, string> = {
  C: "قابل‌شمارش (C)",
  U: "غیرقابل‌شمارش (U)",
  "C/U": "قابل‌شمارش و غیرقابل‌شمارش (C/U)",
};

const COUNTABILITY_SHORT_FA: Record<DictCountability, string> = {
  C: "قابل‌شمارش",
  U: "غیرقابل‌شمارش",
  "C/U": "C/U",
};

/** برچسب کوتاه بافت دستوری فارسی برای واژه‌های چندمعنایی */
export function formatPosContextFa(pos: string): string {
  return POS_CONTEXT_FA[posFamilyOf(pos)] ?? "";
}

/** برچسب فارسی لحن و حوزهٔ کاربرد */
export function formatRegisterLabelFa(register: DictRegister): string {
  return REGISTER_LABEL_FA[register];
}

/** برچسب کامل فارسی وضعیت شمارش‌پذیری اسم */
export function formatCountabilityLabelFa(countability: DictCountability): string {
  return COUNTABILITY_LABEL_FA[countability];
}

/** برچسب فشردهٔ شمارش‌پذیری برای نشان‌های کنار حس واژه */
export function formatCountabilityShortFa(countability: DictCountability): string {
  return COUNTABILITY_SHORT_FA[countability];
}

/** بازیابی مستقیم نکتهٔ آموزشی یک واژه از بانک فارسی‌زبانان */
export function getPedagogicalNote(word: string): PedagogicalNote | undefined {
  return ALL_PEDAGOGICAL_NOTES[word.trim().toLowerCase()];
}

/** تعداد کل واژگان پوشش‌داده‌شده در بانک نکات آموزشی */
export function getPedagogicalNoteCount(): number {
  return Object.keys(ALL_PEDAGOGICAL_NOTES).length;
}

/** اتصال ایمن نکات آموزشی، الگوی گرامری و شمارش‌پذیری (C/U) به حس هم‌نقش مدخل */
export function applyPedagogicalNote(entry: UniversalDictEntry): void {
  const note = ALL_PEDAGOGICAL_NOTES[entry.headword.trim().toLowerCase()];
  if (!note || entry.senses.length === 0) return;

  const exactPosTarget = note.posFamily
    ? entry.senses.find((s) => posFamilyOf(s.pos) === note.posFamily)
    : undefined;
  const fallbackTarget = !note.posFamily
    ? entry.senses[0]
    : exactPosTarget ?? entry.senses.find((s) => !posFamilyOf(s.pos)) ?? entry.senses[0];

  if (!fallbackTarget) return;
  if (!fallbackTarget.countability && note.countability && (!note.posFamily || posFamilyOf(fallbackTarget.pos) === "n" || !posFamilyOf(fallbackTarget.pos))) {
    fallbackTarget.countability = note.countability;
  }
  if (!fallbackTarget.register && note.register) fallbackTarget.register = note.register;
  if (!fallbackTarget.naturalFa && note.naturalFa) fallbackTarget.naturalFa = note.naturalFa;
  if (!fallbackTarget.pattern && note.pattern) fallbackTarget.pattern = note.pattern;
  if (!fallbackTarget.usageNoteFa && note.usageNoteFa) fallbackTarget.usageNoteFa = note.usageNoteFa;
  if (!fallbackTarget.commonMistakeFa && note.commonMistakeFa) fallbackTarget.commonMistakeFa = note.commonMistakeFa;
}
