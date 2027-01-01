import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import type { DictEntry, VocabEntry } from "@/data/types";
import { cleanHeadword } from "../word-clean";
import { COLLOCATION_GLOSS_FA } from "./collocation-glosses";
import { buildEntryMatchPattern } from "./phrase-matcher";
import { resolveRelationGloss } from "./relation-gloss-lexicon";

export type QuickQuizKind = "cloze" | "collocation" | "meaning";
export type QuickQuizSource = "recent" | "starred" | "book";

export interface QuickQuizQuestion {
  id: string;
  kind: QuickQuizKind;
  source: QuickQuizSource;
  headword: string;
  promptTitle: string;
  promptBody: string;
  promptHintFa?: string;
  options: string[];
  correctIndex: number;
  answerLabel: string;
  explanationFa: string;
  contextEn?: string;
  contextFa?: string;
}

export interface QuickQuizInput {
  recentWords: readonly string[];
  starredWords: readonly string[];
  bookDictionary: readonly DictEntry[];
  bookVocab: readonly VocabEntry[];
  count?: number;
  seed?: number;
}

interface Candidate { headword: string; norm: string; source: QuickQuizSource; meaningFa?: string; examples: string[]; }
interface ColloMatch { phrase: string; fa: string; blanked: string; answer: string; }

const COLLOCATION_VERBS = ["make", "do", "take", "pay", "give", "keep", "save", "have", "catch", "break", "solve", "gain", "tell", "raise", "set", "go", "get", "play", "spend", "waste"];
const FALLBACK_DISTRACTORS = ["decision", "effort", "attention", "advice", "progress", "challenge", "habit", "energy", "mistake", "routine", "memory", "planet"];

function makeRng(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) || 1) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** تشخیص نشت جواب داخل صورت سؤال (مرز واژه و بی‌حساس به حروف بزرگ/کوچک) */
export function hasAnswerLeakInPrompt(promptBody: string, answer: string): boolean {
  const cleanAns = answer.trim();
  if (!cleanAns) return false;
  const escaped = cleanAns.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z])${escaped}(?![A-Za-z])`, "i").test(promptBody);
}

function maskAllOccurrences(sentence: string, headword: string): { masked: string; matched: string } | null {
  const pattern = buildEntryMatchPattern(headword);
  if (!pattern) return null;
  const flags = pattern.regex.flags.includes("g") ? pattern.regex.flags : `${pattern.regex.flags}g`;
  let matched = "";
  const masked = sentence.replace(new RegExp(pattern.regex.source, flags), (m) => {
    if (!matched) matched = m;
    return "_____";
  });
  if (!matched || !masked.includes("_____")) return null;
  if (hasAnswerLeakInPrompt(masked, matched) || hasAnswerLeakInPrompt(masked, headword)) return null;
  return { masked, matched };
}

function buildOptions(correct: string, pool: readonly string[], rng: () => number): { options: string[]; correctIndex: number } {
  const seen = new Set<string>([correct.trim().toLowerCase()]);
  const distractors: string[] = [];
  for (const item of [...shuffle(pool, rng), ...FALLBACK_DISTRACTORS]) {
    const clean = item.trim();
    const norm = clean.toLowerCase();
    if (!clean || clean.length < 2 || seen.has(norm)) continue;
    seen.add(norm);
    distractors.push(clean);
    if (distractors.length >= 3) break;
  }
  const options = shuffle([correct, ...distractors], rng);
  return { options, correctIndex: options.indexOf(correct) };
}

function findCollocationForWord(normWord: string): ColloMatch | null {
  for (const [phrase, fa] of Object.entries(COLLOCATION_GLOSS_FA)) {
    const tokens = phrase.split(" ");
    if (tokens.length < 2 || tokens.length > 4) continue;
    const lower = tokens.map((t) => t.toLowerCase());
    if (!lower.includes(normWord)) continue;
    const blankIdx = COLLOCATION_VERBS.includes(lower[0]!) ? 0 : lower.indexOf(normWord);
    const answer = tokens[blankIdx]!;
    const blanked = tokens.map((t, idx) => (idx === blankIdx ? "_____" : t)).join(" ");
    if (!hasAnswerLeakInPrompt(blanked, answer)) return { phrase, fa, blanked, answer };
  }
  return null;
}

function makeColloQ(cand: Candidate, collo: ColloMatch, pool: readonly string[], rng: () => number): QuickQuizQuestion {
  const srcPool = COLLOCATION_VERBS.includes(collo.answer.toLowerCase()) ? COLLOCATION_VERBS : pool;
  const { options, correctIndex } = buildOptions(collo.answer, srcPool, rng);
  return {
    id: `collo:${cand.norm}`, kind: "collocation", source: cand.source, headword: cand.headword,
    promptTitle: "هم‌آیند درست را کامل کنید", promptBody: collo.blanked, promptHintFa: `معنی هم‌آیند: ${collo.fa}`,
    options, correctIndex, answerLabel: collo.answer,
    explanationFa: `هم‌آیند صحیح: «${collo.phrase}» (${collo.fa})`, contextEn: collo.phrase, contextFa: collo.fa,
  };
}

function buildQuestion(cand: Candidate, pool: readonly string[], preferCollo: boolean, rng: () => number): QuickQuizQuestion | null {
  const collo = findCollocationForWord(cand.norm);
  if (preferCollo && collo) return makeColloQ(cand, collo, pool, rng);

  for (const ex of cand.examples) {
    const res = maskAllOccurrences(ex, cand.headword);
    if (!res) continue;
    const faEx = resolveExampleTranslationFa(ex);
    const answer = res.matched.toLowerCase() === cand.norm ? cand.headword : res.matched;
    const { options, correctIndex } = buildOptions(answer, pool, rng);
    return {
      id: `cloze:${cand.norm}`, kind: "cloze", source: cand.source, headword: cand.headword,
      promptTitle: "جای‌خالی جمله را پر کنید", promptBody: res.masked,
      promptHintFa: faEx ? `ترجمهٔ جمله: ${faEx}` : cand.meaningFa ? `راهنمای معنی: ${cand.meaningFa}` : undefined,
      options, correctIndex, answerLabel: answer,
      explanationFa: cand.meaningFa ? `«${cand.headword}» یعنی «${cand.meaningFa}».` : `پاسخ درست در این جمله «${answer}» است.`,
      contextEn: ex, contextFa: faEx,
    };
  }
  if (collo) return makeColloQ(cand, collo, pool, rng);

  if (cand.meaningFa && !hasAnswerLeakInPrompt(cand.meaningFa, cand.headword)) {
    const { options, correctIndex } = buildOptions(cand.headword, pool, rng);
    return {
      id: `meaning:${cand.norm}`, kind: "meaning", source: cand.source, headword: cand.headword,
      promptTitle: "معادل انگلیسی این معنی چیست؟", promptBody: cand.meaningFa,
      options, correctIndex, answerLabel: cand.headword,
      explanationFa: `«${cand.headword}» به معنی «${cand.meaningFa}» است.`,
    };
  }
  return null;
}

/** تولید آفلاین ۳ تا ۵ سؤال سریع از جست‌وجوهای اخیر، نشان‌شده‌ها و fallback کتاب فعال */
export function generateQuickDictQuiz(input: QuickQuizInput): QuickQuizQuestion[] {
  const targetCount = Math.min(5, Math.max(3, Math.floor(input.count ?? 5)));
  const rng = makeRng(input.seed ?? Date.now());
  const dictByNorm = new Map<string, DictEntry>();
  const vocabByNorm = new Map<string, VocabEntry>();
  for (const d of input.bookDictionary) {
    const k = (cleanHeadword(d.word) || d.word).trim().toLowerCase();
    if (k && !dictByNorm.has(k)) dictByNorm.set(k, d);
  }
  for (const v of input.bookVocab) {
    const k = (cleanHeadword(v.word) || v.word).trim().toLowerCase();
    if (k && !vocabByNorm.has(k)) vocabByNorm.set(k, v);
  }
  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  const push = (rawWord: string, source: QuickQuizSource) => {
    const headword = (cleanHeadword(rawWord) || rawWord).trim();
    const norm = headword.toLowerCase();
    if (!headword || !/[a-z]/i.test(headword) || seen.has(norm)) return;
    seen.add(norm);
    const d = dictByNorm.get(norm);
    const v = vocabByNorm.get(norm);
    const examples = [...(d?.examples ?? []), ...(v?.example ? [v.example] : [])].filter((s) => s.trim().length >= 10);
    const meaningFa = v?.meaning?.trim() || (d?.definition && /[\u0600-\u06FF]/.test(d.definition) ? d.definition.trim() : undefined) || resolveRelationGloss(norm) || undefined;
    candidates.push({ headword, norm, source, meaningFa, examples });
  };
  input.recentWords.forEach((w) => push(w, "recent"));
  input.starredWords.forEach((w) => push(w, "starred"));
  shuffle(input.bookDictionary, rng).forEach((d) => push(d.word, "book"));
  shuffle(input.bookVocab, rng).forEach((v) => push(v.word, "book"));
  shuffle(Object.keys(COLLOCATION_GLOSS_FA), rng).forEach((p) => { const w = p.split(" ").at(-1); if (w) push(w, "book"); });

  const pool = candidates.map((c) => c.headword);
  const questions: QuickQuizQuestion[] = [];
  const used = new Set<string>();
  for (const cand of candidates) {
    if (questions.length >= targetCount) break;
    const q = buildQuestion(cand, pool, questions.length % 2 === 1, rng);
    if (!q || used.has(q.headword.toLowerCase())) continue;
    used.add(q.headword.toLowerCase());
    questions.push(q);
  }
  return questions;
}
