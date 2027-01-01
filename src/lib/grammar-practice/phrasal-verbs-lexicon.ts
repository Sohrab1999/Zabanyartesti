/**
 * فرهنگ‌لغت آفلاین ۷۰ موردی افعال دوکلمه‌ای جداشدنی (۲۰ مورد، ص ۶۶)
 * و جدانشدنی / «صفت + حرف اضافه» (۵۰ مورد، ص ۶۵) پایهٔ یازدهم درس ۲ (`grade-11:g11-2-2`).
 */

export interface SeparablePhrasalEntry {
  readonly id: string; readonly verb: string; readonly particle: string;
  readonly separable: true; readonly dualNoteFa?: string;
}

export interface InseparablePhrasalEntry {
  readonly id: string; readonly label: string; readonly heads: readonly string[];
  readonly preps: readonly string[]; readonly separable: false;
  readonly allowObjectBeforePrep?: true; readonly dualNoteFa?: string; readonly ocrAlias?: string;
}

export const OBJECT_PRONOUNS = ["me", "you", "him", "her", "it", "us", "them"] as const;
export const SUBJECT_ONLY_PRONOUNS = ["i", "he", "she", "we", "they"] as const;
export const SEPARABLE_PARTICLES = ["up", "down", "on", "off", "back", "away", "apart", "out"] as const;

const DUAL_LOOK_UP_NOTE = "دوگانه در منبع: «نگاه کردن به بالا» (جدانشدنی، ص ۶۵) در برابر «جستجوی معنی لغت» (جداشدنی: look it up، ص ۶۶).";

const sep = (id: string, verb: string, particle: string, dualNoteFa?: string): SeparablePhrasalEntry => (
  dualNoteFa ? { id, verb, particle, separable: true, dualNoteFa } : { id, verb, particle, separable: true }
);

/** دقیقاً ۲۰ فعل دوکلمه‌ای جداشدنی جدول صفحهٔ ۶۶ (`src/data/grade-11/grammar.ts` L787–796). */
export const SEPARABLE_PHRASAL_VERBS: readonly SeparablePhrasalEntry[] = [
  sep("turn-on", "turn", "on"), sep("turn-off", "turn", "off"),
  sep("turn-up", "turn", "up"), sep("turn-down", "turn", "down"),
  sep("give-back", "give", "back"), sep("call-back", "call", "back"),
  sep("pick-up", "pick", "up"), sep("look-up-sep", "look", "up", DUAL_LOOK_UP_NOTE),
  sep("wake-up", "wake", "up"), sep("put-on", "put", "on"),
  sep("take-off", "take", "off"), sep("take-apart", "take", "apart"),
  sep("put-out", "put", "out"), sep("throw-away", "throw", "away"),
  sep("find-out", "find", "out"), sep("add-up", "add", "up"),
  sep("keep-on", "keep", "on"), sep("bring-up", "bring", "up"),
  sep("use-up", "use", "up"), sep("figure-out", "figure", "out"),
];

/** فعل جداشدنیِ تکمیلی از تست جامع پایه یازدهم (`questions-comprehensive.ts` L84). */
export const EXTRA_SOURCE_SEPARABLE: readonly SeparablePhrasalEntry[] = [sep("give-up", "give", "up")];

const ins = (
  id: string, label: string, heads: readonly string[], preps: readonly string[],
  extra?: Pick<InseparablePhrasalEntry, "allowObjectBeforePrep" | "dualNoteFa" | "ocrAlias">,
): InseparablePhrasalEntry => ({ id, label, heads, preps, separable: false, ...extra });

/** دقیقاً ۵۰ مورد جدول جدانشدنی و «صفت + حرف اضافه» صفحهٔ ۶۵ (`src/data/grade-11/grammar.ts` L742–766). */
export const INSEPARABLE_PHRASAL_ENTRIES: readonly InseparablePhrasalEntry[] = [
  ins("listen-to", "listen to", ["listen"], ["to"]), ins("different-from", "different from", ["different"], ["from"]),
  ins("similar-to", "similar to", ["similar"], ["to"]), ins("responsible-for", "responsible for", ["responsible"], ["for"]),
  ins("agree-about-with", "agree about / with", ["agree"], ["about", "with"]), ins("good-at", "good at", ["good"], ["at"]),
  ins("disagree-about-with", "disagree about / with", ["disagree"], ["about", "with"]), ins("plan-for", "plan for", ["plan"], ["for"]),
  ins("think-about", "think about", ["think"], ["about"]), ins("sorry-about-of", "sorry about / of", ["sorry"], ["about", "of"]),
  ins("tired-of", "tired of", ["tired"], ["of"]), ins("careful-about-of", "careful about / of", ["careful"], ["about", "of"]),
  ins("afraid-of", "afraid of", ["afraid"], ["of"]), ins("bored-with", "bored with", ["bored"], ["with"]),
  ins("vary-in", "vary in", ["vary"], ["in"]), ins("laugh-at", "laugh at", ["laugh"], ["at"]),
  ins("consist-of", "consist of", ["consist"], ["of"]), ins("wait-for", "wait for", ["wait"], ["for"]),
  ins("rely-depend-on", "rely on = depend on", ["rely", "depend"], ["on"]), ins("full-of", "full of", ["full"], ["of"]),
  ins("satisfied-with", "satisfied with", ["satisfied"], ["with"]), ins("look-at", "look at", ["look"], ["at"]),
  ins("ashamed-of", "ashamed of", ["ashamed"], ["of"]), ins("look-for", "look for", ["look"], ["for"]),
  ins("worry-concern-about", "worry / concern about", ["worry", "concern"], ["about"]), ins("look-after", "look after", ["look"], ["after"]),
  ins("happen-to", "happen to", ["happen"], ["to"]), ins("talk-to-about", "talk to / about", ["talk"], ["to", "about"]),
  ins("communicate-with", "communicate with", ["communicate"], ["with"]), ins("speak-to-about", "speak to / about", ["speak"], ["to", "about"]),
  ins("ask-for", "ask for", ["ask"], ["for"]), ins("interested-in", "interested in", ["interested"], ["in"]),
  ins("amount-of", "amount of", ["amount"], ["of"]), ins("get-on-off", "get on / get off", ["get"], ["on", "off"]),
  ins("keep-off", "keep off", ["keep"], ["off", "of"], { allowObjectBeforePrep: true, ocrAlias: "keep of" }),
  ins("apply-for", "apply for", ["apply"], ["for"]),
  ins("range-from-to", "range from ... to", ["range"], ["from"]), ins("behave-towards", "behave towards", ["behave"], ["towards", "toward"]),
  ins("influence-by", "influence by", ["influence"], ["by"]), ins("shout-at", "shout at", ["shout"], ["at"]),
  ins("translate-into", "translate into", ["translate"], ["into"], { allowObjectBeforePrep: true }),
  ins("thank-for", "thank for", ["thank"], ["for"], { allowObjectBeforePrep: true }),
  ins("surprise-at", "surprise at", ["surprise"], ["at"]), ins("reply-to", "reply to", ["reply"], ["to"]),
  ins("add-to", "add to", ["add"], ["to"], { allowObjectBeforePrep: true }),
  ins("divide-into", "divide into", ["divide"], ["into"], { allowObjectBeforePrep: true }),
  ins("look-up-insep", "look up", ["look"], ["up"], { dualNoteFa: DUAL_LOOK_UP_NOTE }),
  ins("learn-about", "learn about", ["learn"], ["about"]),
  ins("care-for", "care for", ["care"], ["for"]), ins("familiar-with", "familiar with", ["familiar"], ["with"]),
];

/** فعل جدانشدنی تکمیلی از تست جامع پایه یازدهم (`questions-comprehensive.ts` L82). */
export const EXTRA_SOURCE_INSEPARABLE: readonly InseparablePhrasalEntry[] = [ins("belong-to", "belong to", ["belong"], ["to"])];

const IRREGULAR_FORMS: Readonly<Record<string, readonly string[]>> = {
  give: ["gave", "given", "giving"], wake: ["woke", "woken", "waking"], put: ["puts", "putting"],
  take: ["took", "taken", "taking"], throw: ["threw", "thrown"], find: ["found"], keep: ["kept"],
  bring: ["brought"], think: ["thought"], speak: ["spoke", "spoken"], get: ["got", "gotten", "getting"],
  plan: ["planned", "planning"], learn: ["learnt"],
};

/** بررسی تطابق یک توکن با شکل پایه یا صرفیِ فعل/صفت. */
export function matchesLexiconHead(token: string, base: string): boolean {
  if (token === base || token === `${base}s` || token === `${base}es` || token === `${base}ed` || token === `${base}ing`) return true;
  if (IRREGULAR_FORMS[base]?.includes(token)) return true;
  if (base.endsWith("e") && (token === `${base}d` || token === `${base.slice(0, -1)}ing`)) return true;
  return base.endsWith("y") && (token === `${base.slice(0, -1)}ies` || token === `${base.slice(0, -1)}ied`);
}
