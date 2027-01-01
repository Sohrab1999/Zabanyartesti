/**
 * بررسی‌کنندهٔ توکنیِ آفلاین برای تمرین بازیابی ۳بخشی اسم مصدر (`grade-11:g11-2-3`):
 * ۱) فاعل مصدری و مطابقت شمار فعل، ۲) اسم مصدر پس از حرف اضافه/۲۷ فعل/`go`/`NO`
 * با مسیر نرم `like/love/hate`، ۳) متمم فاعلی غیرِاستمراری یا ۹ فعل حسی (`V1`/`V-ing`).
 */

import {
  detectIngSpellingSlip, GERUND_DUAL_VERBS, GERUND_PREPOSITIONS, GERUND_STRICT_VERBS,
  GO_FORMS, isGerundWord, NO_SIGN_GERUNDS, SENSORY_VERBS,
} from "./gerund-lexicon";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const SINGULAR_V = new Set([
  "is", "isn't", "was", "wasn't", "has", "hasn't", "doesn't", "causes", "helps", "makes", "relaxes", "keeps",
  "takes", "gives", "improves", "lowers", "decreases", "protects", "needs", "requires", "brings", "leads", "means", "costs", "seems", "becomes", "hurts", "creates", "saves",
]);
const PLURAL_V = new Set([
  "are", "aren't", "were", "weren't", "have", "haven't", "don't", "cause", "help", "make", "relax", "keep",
  "take", "give", "improve", "lower", "decrease", "protect", "need", "require", "bring", "lead", "mean", "cost", "seem", "become", "hurt", "create", "save",
]);
const PREP_SET = new Set<string>(GERUND_PREPOSITIONS.filter((p) => p !== "to"));
const GO_SET = new Set<string>(GO_FORMS);
const NO_SIGN_SET = new Set<string>(NO_SIGN_GERUNDS);
const STRICT_1 = new Set(GERUND_STRICT_VERBS.filter((v) => !v.base.includes(" ")).flatMap((v) => v.forms));
const STRICT_2 = GERUND_STRICT_VERBS.filter((v) => v.base.includes(" ")).flatMap((v) => v.forms);
const SOFT_DUAL = new Set(GERUND_DUAL_VERBS.filter((v) => v.softAcceptToInf).flatMap((v) => v.forms));
const DUAL_1 = new Set(GERUND_DUAL_VERBS.filter((v) => !v.softAcceptToInf && !v.base.includes(" ")).flatMap((v) => v.forms));
const DUAL_2 = GERUND_DUAL_VERBS.filter((v) => v.base.includes(" ")).flatMap((v) => v.forms);
const SENSORY_SET = new Set(SENSORY_VERBS.flatMap((v) => v.forms));
const BARE_V = new Set(["invite", "read", "write", "swim", "fish", "smoke", "park", "say", "eat", "go", "watch", "raise", "hit", "make", "play", "drive", "study", "wash", "sing", "open", "tell", "use", "walk", "run", "leave"]);
const COMP_SUBJ = new Set(["hobby", "sport", "activity", "pastime", "job", "goal", "dream", "plan", "way", "habit", "favorite", "favourite", "duty", "problem", "passion"]);
const HUMAN_SUBJ = new Set(["i", "you", "he", "she", "we", "they", "ali", "sara", "reza", "mina", "students", "children", "people", "boys", "girls"]);
const DET_OBJ = new Set(["me", "you", "him", "her", "it", "us", "them", "my", "your", "his", "our", "their", "the", "a", "an", "that", "this", "some", "ali", "sara", "sister", "brother", "friend", "boy", "girl", "man", "woman"]);

type Slip = { wrong: string; correct: string } | null;
const makeCheck = (id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem => (
  { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa }
);
const tokenize = (lower: string): string[] => lower.replace(/[’‘]/g, "'").replace(/[^a-z'\s]/g, " ").split(/\s+/).filter(Boolean);

function checkSubjectAgreement(t: readonly string[], wc: number, slip: Slip): RetrievalCheckItem[] {
  const thatIdx = t.indexOf("that");
  let start = thatIdx > 0 && thatIdx <= 4 ? thatIdx + 1 : 0;
  if (t[start] === "recently" || t[start] === "today" || t[start] === "usually") start += 1;
  const sub = t.slice(start);
  const f = sub[0] === "not" ? 1 : 0;
  const startsGerund = Boolean(sub[f] && isGerundWord(sub[f]));
  let vIdx = -1; let vKind: "s" | "p" | null = null;
  for (let i = f + 1; i < sub.length; i += 1) {
    if (SINGULAR_V.has(sub[i])) { vIdx = i; vKind = "s"; break; }
    if (PLURAL_V.has(sub[i])) { vIdx = i; vKind = "p"; break; }
  }
  let count = startsGerund ? 1 : 0;
  for (let i = f + 1; startsGerund && i < vIdx - 1; i += 1) {
    if (sub[i] === "and" && (isGerundWord(sub[i + 1]) || (sub[i + 1] === "not" && isGerundWord(sub[i + 2] ?? "")))) count = 2;
  }
  const agreeOk = Boolean(startsGerund && vKind && ((count === 1 && vKind === "s") || (count >= 2 && vKind === "p")));
  return [
    makeCheck("g11-2-3-subj-gerund-found", "شروع جمله (یا بند پیرو) با اسم مصدر در نقش فاعل", startsGerund && !slip,
      count >= 2 ? "دو اسم مصدر متصل با and در جایگاه فاعل شناسایی شدند." : "اسم مصدر در جایگاه فاعل جمله شناسایی شد.",
      slip ? `لغزش املایی «${slip.wrong}» یافت شد (املای درست: ${slip.correct})؛ پس از اصلاح املا، ساختار فاعل درست خواهد بود.`
        : "جمله (یا بند پس از that) را با یک یا دو اسم مصدر (V-ing) شروع کنید؛ مثلاً Swimming in the sea is..."),
    makeCheck("g11-2-3-subj-verb-agreement", "مطابقت شمار فعل با تعداد اسم مصدرهای فاعل (۱ → مفرد / ۲ با and → جمع)", agreeOk,
      count >= 2 ? "فعل جمع برای دو اسم مصدر متصل با and کاملاً درست است." : "فعل مفرد برای یک اسم مصدر (حتی با مفعول جمع) کاملاً درست است.",
      count === 1 && vKind === "p" ? "یک اسم مصدر به‌عنوان فاعل (حتی با مفعول جمع) فعل مفرد می‌گیرد (is / has / causes ✓ نه are ✗)."
        : count >= 2 && vKind === "s" ? "دو اسم مصدر متصل با and دو فعالیت مستقل می‌سازند و فعل جمع می‌گیرند (are / take ✓ نه is ✗)."
          : "پس از عبارت فاعل مصدری، فعل متناسب با شمار آن (مفرد برای ۱، جمع برای ۲ با and) بیاورید."),
    makeCheck("g11-2-3-subj-complete", "کامل بودن جمله (حداقل ۵ واژه) بدون خطای املایی -ing", wc >= 5 && !slip,
      "جمله کامل و بدون لغزش املایی `-ing` است.",
      slip ? `ابتدا املای «${slip.wrong}» را به «${slip.correct}» اصلاح کنید.` : "جملهٔ کامل‌تری (حداقل ۵ واژه) با فاعل اسم مصدر بنویسید."),
  ];
}

function checkPrepOrVerb(t: readonly string[], wc: number, slip: Slip): RetrievalCheckItem[] {
  let trig = false; let okG = false; let noSign = false;
  let prepTrap = false; let strictTrap = false; let dualSoft = false;
  for (let i = 0; i < t.length; i += 1) {
    const w = t[i]; const n1 = t[i + 1] ?? ""; const n2 = t[i + 2] ?? ""; const pair = `${w} ${n1}`;
    if (w === "no" && (isGerundWord(n1) || n1 === "to" || NO_SIGN_SET.has(n1) || BARE_V.has(n1))) {
      trig = true; noSign = true; if (isGerundWord(n1)) okG = true; else strictTrap = true;
    } else if (GO_SET.has(w) && (isGerundWord(n1) || (n1 === "to" && BARE_V.has(n2)))) {
      trig = true; if (isGerundWord(n1)) okG = true;
    } else if (STRICT_2.includes(pair) || DUAL_2.includes(pair)) {
      trig = true; if (isGerundWord(n2) || (n2 === "not" && isGerundWord(t[i + 3] ?? ""))) okG = true; else if (n2 === "to") strictTrap = true;
    } else if (STRICT_1.has(w) || DUAL_1.has(w)) {
      trig = true; if (isGerundWord(n1) || (n1 === "not" && isGerundWord(n2))) okG = true; else if (n1 === "to" && BARE_V.has(n2)) strictTrap = true;
    } else if (SOFT_DUAL.has(w)) {
      trig = true; if (isGerundWord(n1) || (n1 === "not" && isGerundWord(n2))) okG = true; else if (n1 === "to" && BARE_V.has(n2)) dualSoft = true;
    } else if (PREP_SET.has(w) || (w === "to" && t[i - 1] === "forward")) {
      if (isGerundWord(n1) || (n1 === "not" && isGerundWord(n2))) { trig = true; okG = true; }
      else if ((n1 === "to" && BARE_V.has(n2)) || BARE_V.has(n1)) { trig = true; prepTrap = true; }
    }
  }
  return [
    makeCheck("g11-2-3-trigger-found", "شناسایی محرک معتبر (۲۴ حرف اضافه، ۲۷ فعل منبع، go یا NO)", trig,
      "محرک معتبرِ اسم مصدر از فهرست درس ۲ شناسایی شد.",
      "از یکی از ۲۴ حرف اضافه (مثل without، for، by، in)، ۲۷ فعل منبع (مثل enjoy، avoid، mind)، فعل go یا تابلوی No استفاده کنید."),
    makeCheck("g11-2-3-gerund-after-trigger", "آمدن اسم مصدر (V-ing یا not + V-ing) بلافاصله پس از محرک", okG && !prepTrap && !strictTrap && !dualSoft && !slip,
      "اسم مصدر (`V-ing`) دقیقاً در جایگاه صحیح پس از محرک قرار گرفته است.",
      dualSoft ? "از نظر گرامری با like/love/hate صورت `to + V1` هم در درس ۳ مجاز است، اما در این تمرین هدف ساخت اسم مصدر (`V-ing`) است؛ آن را به `-ing` تبدیل کنید."
        : prepTrap ? "بلافاصله پس از حرف اضافه، فعل همیشه `V-ing` می‌آید نه `to + V1` یا `V1` (Thanks for inviting / without saying ✓)."
          : strictTrap ? "پس از این فعلِ اسم‌مصدرپذیر (یا تابلوی No) فقط `V-ing` درست است نه `to + V1` (enjoy watching / avoid hitting ✓)."
            : slip ? `لغزش املایی «${slip.wrong}» یافت شد؛ املای استاندارد «${slip.correct}» است.`
              : "بلافاصله پس از حرف اضافه، فعل خاص، go یا No شکل `V-ing` بیاورید."),
    makeCheck("g11-2-3-prep-complete", "کامل بودن جمله (حداقل ۴ واژه یا تابلوی No + V-ing) بدون خطای املایی", (noSign ? wc >= 3 : wc >= 4) && !slip && !prepTrap && !strictTrap,
      "ساختار جمله کامل و بدون خطای ساختاری یا املایی است.",
      slip ? `ابتدا املای «${slip.wrong}» را به «${slip.correct}» اصلاح کنید.` : "جملهٔ کامل‌تری (حداقل ۴ واژه) با الگوی درست `V-ing` بنویسید."),
  ];
}

function checkSensoryOrComplement(t: readonly string[], wc: number, slip: Slip): RetrievalCheckItem[] {
  const beIdx = t.findIndex((w) => w === "is" || w === "was" || w === "are" || w === "were");
  const compSubj = beIdx > 0 && t.slice(0, beIdx).some((w) => COMP_SUBJ.has(w));
  const beGer = beIdx > 0 && (isGerundWord(t[beIdx + 1] ?? "") || (t[beIdx + 1] === "not" && isGerundWord(t[beIdx + 2] ?? "")));
  const isComp = compSubj && (t[beIdx] === "is" || t[beIdx] === "was") && beGer;
  const contTrap = beIdx > 0 && !compSubj && beGer && t.slice(0, beIdx).some((w) => HUMAN_SUBJ.has(w));
  let hasSens = false; let sensV1 = false; let sensVing = false; let sensToTrap = false;
  for (let i = 0; i < t.length; i += 1) {
    if (!SENSORY_SET.has(t[i])) continue;
    hasSens = true;
    const o = t[i + 1] === "to" ? i + 2 : i + 1;
    for (let j = o + 1; j <= Math.min(o + 3, t.length - 1); j += 1) {
      if (j > o && !DET_OBJ.has(t[o])) break;
      if (t[j] === "to" && BARE_V.has(t[j + 1] ?? "")) { sensToTrap = true; break; }
      if (isGerundWord(t[j])) { sensVing = true; break; }
      if (BARE_V.has(t[j])) { sensV1 = true; break; }
    }
  }
  return [
    makeCheck("g11-2-3-sc-pattern-found", "شناسایی الگوی متمم فاعلی غیرِاستمراری یا یکی از ۹ فعل حسی منبع", isComp || hasSens,
      isComp ? "ساختار متمم فاعلی (`My favorite hobby is + V-ing`) بدون خطای استمراری شناسایی شد." : "یکی از ۹ فعل حسی جدول تخصصی صفحهٔ ۶۸ شناسایی شد.",
      contTrap ? "این جمله زمان حال/گذشته استمراری است (فاعل انسانی کار را انجام می‌دهد) نه متمم فاعلی! برای متمم فاعلی از الگوی My favorite hobby is hiking استفاده کنید."
        : "یا متمم فاعلی غیرِاستمراری (My favorite hobby is hiking) یا یکی از ۹ فعل حسی (see/hear/watch/feel/notice/find/listen/smell/taste) بسازید."),
    makeCheck("g11-2-3-sc-structure-valid", "صحت ساختار پس از is/was یا فعل حسی (بدون to + V1)", !sensToTrap && !slip && (isComp || sensV1 || sensVing),
      isComp ? "متمم فاعلی با `is/was + V-ing` کاملاً درست است."
        : sensV1 ? "فعل حسی + مفعول + `V1` درست است (دلالت بر مشاهده/شنیدن کل عمل از ابتدا تا انتها)."
          : "فعل حسی + مفعول + `V-ing` درست است (دلالت بر مشاهده/شنیدن بخشی از عمل در حال جریان).",
      sensToTrap ? "پس از فعل حسی + مفعول هرگز `to + V1` نمی‌آید؛ برای کل عمل `V1` و برای بخشی از عمل `V-ing` بگذارید (I saw her wash / washing ✓)."
        : slip ? `لغزش املایی «${slip.wrong}» یافت شد؛ املای درست «${slip.correct}» است.`
          : "پس از فعل حسی و مفعول، شکل ساده (`V1`) یا `V-ing` بیاورید (مثلاً I saw my sister washing the dishes)."),
    makeCheck("g11-2-3-sc-complete", "کامل بودن جمله (حداقل ۵ واژه) بدون خطای املایی", wc >= 5 && !slip && !sensToTrap,
      "جمله کامل و بدون خطای ساختاری یا املایی است.", "جملهٔ کامل‌تری (حداقل ۵ واژه) و بدون خطای ساختاری بنویسید."),
  ];
}

/** بررسی ساختاری بازیابی مبحث اسم مصدر (`grade-11:g11-2-3`). */
export function checkGerundRetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const wc = sentence.split(/\s+/).filter(Boolean).length;
  const tokens = tokenize(lower);
  const slip = detectIngSpellingSlip(lower);
  const checks = field.targetTense === "g11-2-3-subject-agreement" ? checkSubjectAgreement(tokens, wc, slip)
    : field.targetTense === "g11-2-3-prep-or-verb" ? checkPrepOrVerb(tokens, wc, slip)
      : checkSensoryOrComplement(tokens, wc, slip);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
