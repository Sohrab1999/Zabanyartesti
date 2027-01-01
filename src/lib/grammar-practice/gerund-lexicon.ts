/**
 * فرهنگ‌لغت آفلاین و منبع حقیقت واحد مبحث اسم مصدر (`grade-11:g11-2-3` — صفحات ۶۷ و ۶۸):
 * ۲۷ فعل اسم‌مصدرپذیر (۲۱ تک‌حالته + ۶ دوگانه/حسی)، ۲۴ حرف اضافه، ۹ فعل حسی،
 * الگوهای `go` / `NO` و تشخیص لغزش املایی `-ing` (خالص Pure TS).
 */

export interface GerundVerbEntry {
  readonly base: string;
  readonly forms: readonly string[];
  readonly dualWithTo?: boolean;
  readonly softAcceptToInf?: boolean;
  readonly sensoryOverlap?: boolean;
}

export interface SensoryVerbEntry {
  readonly base: string;
  readonly forms: readonly string[];
}

/** ۲۱ فعل منحصراً/صراحتاً اسم‌مصدرپذیر از جدول صفحهٔ ۶۸ (`grammar.ts` خطوط ۹۰۳–۹۱۶). */
export const GERUND_STRICT_VERBS: readonly GerundVerbEntry[] = [
  { base: "enjoy", forms: ["enjoy", "enjoys", "enjoyed", "enjoying"] },
  { base: "practice", forms: ["practice", "practices", "practiced", "practise", "practises", "practised"] },
  { base: "finish", forms: ["finish", "finishes", "finished"] },
  { base: "imagine", forms: ["imagine", "imagines", "imagined"] },
  { base: "discuss", forms: ["discuss", "discusses", "discussed"] },
  { base: "miss", forms: ["miss", "misses", "missed"] },
  { base: "quit", forms: ["quit", "quits", "quitted"] },
  { base: "mind", forms: ["mind", "minds", "minded"] },
  { base: "keep", forms: ["keep", "keeps", "kept"] },
  { base: "dislike", forms: ["dislike", "dislikes", "disliked"] },
  { base: "deny", forms: ["deny", "denies", "denied"] },
  { base: "avoid", forms: ["avoid", "avoids", "avoided"] },
  { base: "consider", forms: ["consider", "considers", "considered"] },
  { base: "risk", forms: ["risk", "risks", "risked"] },
  { base: "suggest", forms: ["suggest", "suggests", "suggested"] },
  { base: "keep on", forms: ["keep on", "keeps on", "kept on"] },
  { base: "appreciate", forms: ["appreciate", "appreciates", "appreciated"] },
  { base: "postpone", forms: ["postpone", "postpones", "postponed"] },
  { base: "give up", forms: ["give up", "gives up", "gave up", "given up"] },
  { base: "forbid", forms: ["forbid", "forbids", "forbade", "forbidden"] },
  { base: "prevent", forms: ["prevent", "prevents", "prevented"] },
];

/** ۶ فعل هم‌پوشان با افعال دوگانهٔ درس ۳ (`g11-3-3`) یا افعال حسی در جدول صفحهٔ ۶۸. */
export const GERUND_DUAL_VERBS: readonly GerundVerbEntry[] = [
  { base: "love", forms: ["love", "loves", "loved"], dualWithTo: true, softAcceptToInf: true },
  { base: "like", forms: ["like", "likes", "liked"], dualWithTo: true, softAcceptToInf: true },
  { base: "hate", forms: ["hate", "hates", "hated"], dualWithTo: true, softAcceptToInf: true },
  { base: "stop", forms: ["stop", "stops", "stopped"], dualWithTo: true },
  { base: "go on", forms: ["go on", "goes on", "went on"], dualWithTo: true },
  { base: "notice", forms: ["notice", "notices", "noticed"], sensoryOverlap: true },
];

/** مجموع کامل ۲۷ فعل جدول صفحهٔ ۶۸ منبع. */
export const GERUND_SOURCE_VERBS: readonly GerundVerbEntry[] = [...GERUND_STRICT_VERBS, ...GERUND_DUAL_VERBS];

/** ۲۴ حرف اضافهٔ فهرست‌شده در `grammar.ts` خط ۸۸۸. */
export const GERUND_PREPOSITIONS = [
  "in", "off", "from", "with", "of", "up", "into", "for", "by", "at", "to", "down",
  "on", "after", "among", "between", "through", "against", "before", "without", "about", "towards", "out", "over",
] as const;

/** ۹ فعل حسی جدول تخصصی صفحهٔ ۶۸ (`grammar.ts` خطوط ۹۵۹–۹۶۳). */
export const SENSORY_VERBS: readonly SensoryVerbEntry[] = [
  { base: "see", forms: ["see", "sees", "saw"] },
  { base: "hear", forms: ["hear", "hears", "heard"] },
  { base: "notice", forms: ["notice", "notices", "noticed"] },
  { base: "listen", forms: ["listen", "listens", "listened"] },
  { base: "taste", forms: ["taste", "tastes", "tasted"] },
  { base: "feel", forms: ["feel", "feels", "felt"] },
  { base: "watch", forms: ["watch", "watches", "watched"] },
  { base: "smell", forms: ["smell", "smells", "smelled", "smelt"] },
  { base: "find", forms: ["find", "finds", "found"] },
];

export const GO_FORMS = ["go", "goes", "went", "gone", "going"] as const;
export const GO_GERUND_ACTIVITIES = ["shopping", "hunting", "swimming", "jogging", "fishing", "hiking", "camping", "running", "walking", "skating", "cycling"] as const;
export const NO_SIGN_GERUNDS = ["smoking", "swimming", "fishing", "parking", "talking", "eating", "drinking", "running", "littering", "diving"] as const;

/** جدول لغزش‌های املایی رایج `-ing` برای تفکیک از خطای ساختاری گرامری. */
export const ING_SPELLING_SLIPS: Readonly<Record<string, string>> = {
  swiming: "swimming", writeing: "writing", stoping: "stopping", inviteing: "inviting",
  shoping: "shopping", siting: "sitting", hiting: "hitting", makeing: "making",
  driveing: "driving", runing: "running", smokeing: "smoking", hikeing: "hiking",
  takeing: "taking", giveing: "giving", comeing: "coming", joging: "jogging", planing: "planning",
};

const NON_GERUND_ING = new Set([
  "thing", "something", "nothing", "anything", "everything", "morning", "evening", "during", "spring", "string", "bring", "ceiling", "boring", "exciting", "interesting",
]);

/** تشخیص اسم مصدر یا صورت `-ing` معتبر (به‌جز اسامی/صفات رایجِ ختم‌شده به `-ing`). */
export function isGerundWord(word: string): boolean {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  return clean.length >= 5 && clean.endsWith("ing") && !NON_GERUND_ING.has(clean);
}

/** تشخیص خطای املایی ساخت `-ing` در متن ورودی. */
export function detectIngSpellingSlip(lower: string): { wrong: string; correct: string } | null {
  const tokens = lower.replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    const fixed = ING_SPELLING_SLIPS[tok];
    if (fixed) return { wrong: tok, correct: fixed };
  }
  return null;
}
