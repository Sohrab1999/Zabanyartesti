/**
 * بررسی‌کنندهٔ توکنیِ آفلاین برای تمرین بازیابی ۳بخشی افعال دوکلمه‌ای (`grade-11:g11-2-2`):
 * ۱) فعل جداشدنی با ضمیر مفعولی در وسط، ۲) فعل/صفت جدانشدنی با مفعول پس از حرف اضافه،
 * ۳) جفت/جملهٔ ترکیبی با مفعول اسمی و ضمیری یا تقابل جداشدنی و جدانشدنی.
 */

import {
  EXTRA_SOURCE_INSEPARABLE, EXTRA_SOURCE_SEPARABLE, INSEPARABLE_PHRASAL_ENTRIES,
  matchesLexiconHead, OBJECT_PRONOUNS, SEPARABLE_PARTICLES, SEPARABLE_PHRASAL_VERBS, SUBJECT_ONLY_PRONOUNS,
} from "./phrasal-verbs-lexicon";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const ALL_SEP = [...SEPARABLE_PHRASAL_VERBS, ...EXTRA_SOURCE_SEPARABLE];
const ALL_INSEP = [...INSEPARABLE_PHRASAL_ENTRIES, ...EXTRA_SOURCE_INSEPARABLE];
const OBJ_SET = new Set<string>(OBJECT_PRONOUNS);
const SUBJ_SET = new Set<string>(SUBJECT_ONLY_PRONOUNS);
const PARTICLE_SET = new Set<string>(SEPARABLE_PARTICLES);
const BREAK_AFTER_PRON = new Set([
  "please", "now", "right", "quickly", "slowly", "immediately", "here", "there", "today", "tonight", "tomorrow",
  "yesterday", "soon", "again", "already", "yet", "too", "early", "late", "in", "on", "at", "to", "from", "for", "with", "by", "into", "before", "after", "during", "when", "if",
]);
const NON_NOUN_START = new Set(["please", "now", "right", "quickly", "slowly", "here", "there", "early", "late", "soon", "again", "today", "tonight", "not"]);
const DET_START = new Set(["the", "a", "an", "this", "that", "these", "those", "my", "your", "his", "her", "our", "their"]);

interface ScanResult {
  sepFound: boolean; sepPronMiddle: boolean; sepNounMiddle: boolean; sepNounAfter: boolean;
  sepPronAfterTrap: boolean; sepSubjTrap: boolean; insepFound: boolean; insepPronAfter: boolean;
  insepNounAfter: boolean; insepSplitTrap: boolean; insepSubjTrap: boolean; outOfLexiconPattern: boolean;
}

const makeCheck = (id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem => (
  { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa }
);

const isStandaloneObjPron = (tokens: readonly string[], idx: number): boolean => {
  const tok = tokens[idx];
  return Boolean(tok && OBJ_SET.has(tok) && (tok !== "her" || idx + 1 >= tokens.length || BREAK_AFTER_PRON.has(tokens[idx + 1])));
};

const splitClauses = (lower: string): string[][] => lower.replace(/[’‘]/g, "'")
  .split(/[.!?;,]+|\b(?:and|or|but|while|so|then|because)\b/i)
  .map((part) => part.replace(/[^a-z'\s]/g, " ").split(/\s+/).filter(Boolean))
  .filter((toks) => toks.length > 0);

function scanClauses(clauses: readonly string[][]): ScanResult {
  const s: ScanResult = {
    sepFound: false, sepPronMiddle: false, sepNounMiddle: false, sepNounAfter: false,
    sepPronAfterTrap: false, sepSubjTrap: false, insepFound: false, insepPronAfter: false,
    insepNounAfter: false, insepSplitTrap: false, insepSubjTrap: false, outOfLexiconPattern: false,
  };
  for (const t of clauses) {
    for (let i = 0; i < t.length; i += 1) {
      for (const e of ALL_SEP) {
        if (!matchesLexiconHead(t[i], e.verb)) continue;
        if (t[i + 2] === e.particle && OBJ_SET.has(t[i + 1])) { s.sepFound = true; s.sepPronMiddle = true; }
        else if (t[i + 2] === e.particle && SUBJ_SET.has(t[i + 1])) { s.sepFound = true; s.sepSubjTrap = true; }
        else if (t[i + 1] === e.particle) {
          s.sepFound = true;
          if (isStandaloneObjPron(t, i + 2)) s.sepPronAfterTrap = true;
          else if (SUBJ_SET.has(t[i + 2]) && (i + 3 >= t.length || BREAK_AFTER_PRON.has(t[i + 3]))) s.sepSubjTrap = true;
          else if (t[i + 2] && !SUBJ_SET.has(t[i + 2]) && !NON_NOUN_START.has(t[i + 2])) s.sepNounAfter = true;
        } else {
          for (let j = i + 2; j <= Math.min(i + 5, t.length - 1); j += 1) {
            if (t[j] !== e.particle) continue;
            const mid = t.slice(i + 1, j);
            if (!mid.some((w) => NON_NOUN_START.has(w)) && !(mid.length === 1 && (OBJ_SET.has(mid[0]) || SUBJ_SET.has(mid[0])))) {
              s.sepFound = true; s.sepNounMiddle = true;
            }
          }
        }
      }
      for (const e of ALL_INSEP) {
        if (!e.heads.some((h) => matchesLexiconHead(t[i], h))) continue;
        if (e.preps.includes(t[i + 1])) {
          s.insepFound = true;
          if (isStandaloneObjPron(t, i + 2)) s.insepPronAfter = true;
          else if (SUBJ_SET.has(t[i + 2])) s.insepSubjTrap = true;
          else if (t[i + 2] && !NON_NOUN_START.has(t[i + 2])) s.insepNounAfter = true;
        } else if (!e.allowObjectBeforePrep && e.id !== "look-up-insep") {
          for (let j = i + 2; j <= Math.min(i + 4, t.length - 1); j += 1) {
            if (!e.preps.includes(t[j])) continue;
            const mid = t.slice(i + 1, j);
            if ((mid.length === 1 && (OBJ_SET.has(mid[0]) || SUBJ_SET.has(mid[0]))) || DET_START.has(mid[0])) {
              s.insepFound = true; s.insepSplitTrap = true;
            }
          }
        }
      }
      if (!s.sepFound && !s.insepFound && ((OBJ_SET.has(t[i + 1]) && PARTICLE_SET.has(t[i + 2])) || (PARTICLE_SET.has(t[i + 1]) && isStandaloneObjPron(t, i + 2)))) {
        s.outOfLexiconPattern = true;
      }
    }
  }
  return s;
}

/** بررسی ساختاری بازیابی مبحث افعال دوکلمه‌ای (`grade-11:g11-2-2`). */
export function checkPhrasalVerbsRetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const r = scanClauses(splitClauses(lower));
  const anyTrap = r.sepPronAfterTrap || r.sepSubjTrap || r.insepSplitTrap || r.insepSubjTrap;
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "g11-2-2-separable-pronoun") {
    checks = [
      makeCheck("g11-2-2-sep-verb-found", "شناسایی یکی از ۲۰ فعل جداشدنی جدول صفحهٔ ۶۶", r.sepFound,
        "فعل دوکلمه‌ای جداشدنیِ معتبر از جدول درس ۲ شناسایی شد.",
        r.insepFound ? "این ترکیب در جدول افعال جدانشدنی (ص ۶۵) است؛ از جدول ۲۰ فعل جداشدنی (ص ۶۶) مثل turn on، pick up یا put on استفاده کنید."
          : r.outOfLexiconPattern ? "این فعل خارج از جدول ۷۰ موردی درس ۲ است و جداشدنی بودن آن به‌صورت آفلاین قطعی نیست؛ برای بررسی دقیق از ۲۰ فعل ص ۶۶ (مثل turn on / pick up / look up) استفاده کنید."
            : "یکی از افعال جداشدنی جدول ص ۶۶ (مثل turn on، pick up، put on، take off، look up یا give back) را در جمله بیاورید."),
      makeCheck("g11-2-2-sep-pronoun-middle", "قرار گرفتن ضمیر مفعولی دقیقاً میان فعل و جزء قیدی (Verb + ObjPron + Particle)",
        r.sepPronMiddle && !r.sepPronAfterTrap && !r.sepSubjTrap,
        "ضمیر مفعولی به‌درستی دقیقاً میان فعل و جزء قیدی قرار گرفته است.",
        r.sepPronAfterTrap ? "در فعل جداشدنی، ضمیر مفعولی هرگز بعد از جزء قیدی نمی‌آید؛ آن را در وسط بگذارید (turn it on / picked them up ✓)."
          : r.sepSubjTrap ? "در جایگاه مفعول باید ضمیر مفعولی (me/you/him/her/it/us/them) بیاید نه ضمیر فاعلی (picked them up ✓)."
            : "ضمیر مفعولی (مثل it، them، him یا her) را دقیقاً میان فعل و جزء قیدی بگذارید؛ مثلاً I picked them up..."),
      makeCheck("g11-2-2-sep-complete", "کامل بودن جمله (حداقل ۵ واژه) بدون ترکیب غیرمجاز", words.length >= 5 && !anyTrap,
        "ساختار جمله کامل و عاری از خطای جایگاه یا نوع ضمیر است.",
        anyTrap ? "خطای جایگاه یا نوع ضمیر را در جمله برطرف کنید." : "جملهٔ کامل‌تری (حداقل ۵ واژه) با فعل جداشدنی و ضمیر مفعولی بنویسید."),
    ];
  } else if (field.targetTense === "g11-2-2-inseparable-object") {
    checks = [
      makeCheck("g11-2-2-insep-entry-found", "شناسایی یکی از ۵۰ فعل یا صفت جدانشدنی جدول صفحهٔ ۶۵", r.insepFound,
        "فعل یا صفت جدانشدنی معتبر از جدول صفحهٔ ۶۵ شناسایی شد.",
        r.sepFound ? "این فعل از جدول جداشدنی‌ها (ص ۶۶) است؛ در این بخش از جدول ۵۰تایی جدانشدنی‌ها (مثل listen to، wait for، look after، afraid of، depend on) استفاده کنید."
          : "این ترکیب در جدول ۵۰ موردی ص ۶۵ یافت نشد؛ از اقلام جدول (مثل listen to، afraid of، wait for، look after یا depend on) استفاده کنید."),
      makeCheck("g11-2-2-insep-object-after-prep", "قرار گرفتن مفعول (ضمیر یا اسم) پس از حرف اضافه بدون شکستن ساختار",
        (r.insepPronAfter || r.insepNounAfter) && !r.insepSplitTrap && !r.insepSubjTrap,
        "مفعول به‌درستی پس از حرف اضافه آمده و ساختار جدانشدنی حفظ شده است.",
        r.insepSplitTrap ? "فعل یا صفت جدانشدنی هرگز شکسته نمی‌شود؛ مفعول باید پس از حرف اضافه بیاید (look after him / afraid of them / depend on him ✓)."
          : r.insepSubjTrap ? "پس از حرف اضافه باید ضمیر مفعولی (me/him/her/it/us/them) بیاید نه ضمیر فاعلی (wait for him / afraid of them ✓)."
            : "مفعول (ضمیر مفعولی یا اسم) را بلافاصله پس از حرف اضافه بیاورید؛ مثلاً wait for her یا afraid of them."),
      makeCheck("g11-2-2-insep-complete", "کامل بودن جمله (حداقل ۵ واژه) بدون خطای ساختاری", words.length >= 5 && !r.insepSplitTrap && !r.insepSubjTrap,
        "جملهٔ جدانشدنی کامل و بدون خطای جایگاه است.", "جملهٔ کامل‌تری (حداقل ۵ واژه) با ساختار جدانشدنی بنویسید."),
    ];
  } else {
    const hasNounForm = r.sepNounMiddle || r.sepNounAfter || r.insepNounAfter;
    const hasPronForm = r.sepPronMiddle || r.insepPronAfter;
    checks = [
      makeCheck("g11-2-2-pair-noun-form", "وجود ساختار معتبر با مفعول اسمی (هر دو ترتیب اسم در فعل جداشدنی مجاز است)", hasNounForm,
        "بخش مفعول اسمی درست است (یادآوری: در فعل جداشدنی هر دو ترتیب Turn on the TV و Turn the TV on مجازند).",
        "یک بخش معتبر با مفعول اسمی بیاورید؛ مثلاً Turn the TV on / Turn on the TV یا Put your jacket on."),
      makeCheck("g11-2-2-pair-pronoun-form", "وجود ساختار معتبر با ضمیر مفعولی در جایگاه صحیح بدون خطا", hasPronForm && !anyTrap,
        "بخش ضمیر مفعولی در جایگاه صحیح و بدون خطای نوع ضمیر تنظیم شده است.",
        r.sepPronAfterTrap ? "در فعل جداشدنی، ضمیر مفعولی باید میان فعل و جزء قیدی باشد (turn it on ✓ نه turn on it ✗)."
          : r.insepSplitTrap ? "در فعل جدانشدنی، ضمیر مفعولی باید پس از حرف اضافه باشد (depend on him ✓ نه depend him on ✗)."
            : (r.sepSubjTrap || r.insepSubjTrap) ? "به‌جای ضمیر فاعلی از ضمیر مفعولی (him/her/it/them/us/me) استفاده کنید."
              : "در بخش دوم، یک ترکیب معتبر با ضمیر مفعولی بیاورید؛ مثلاً turn it on یا depend on him."),
      makeCheck("g11-2-2-pair-complete", "کامل بودن جفت/جملهٔ ترکیبی (حداقل ۷ واژه)", words.length >= 7 && !anyTrap,
        "جفت/جملهٔ ترکیبی کامل است و تقابل جایگاه مفعول اسمی و ضمیری روشن است.",
        anyTrap ? "ابتدا خطای جایگاه یا نوع ضمیر را اصلاح کنید." : "جملهٔ ترکیبی کامل‌تری (حداقل ۷ واژه) شامل هر دو بخش اسمی و ضمیری بنویسید."),
    ];
  }
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
