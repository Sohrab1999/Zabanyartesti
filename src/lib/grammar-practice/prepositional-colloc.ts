/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [colloc-g-3] — حروف اضافهٔ وابسته در کالوکیشن‌ها
 * (Prepositional Collocations: Noun/Adj/Verb + Preposition).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const VERB_ADJ_PREP_RE =
  /\b(?:(?:depend|depends|depended|depending)\s+on|proud\s+of|interested\s+in|afraid\s+of|fond\s+of|tired\s+of|good\s+at|famous\s+for|similar\s+to|responsible\s+for)\b/i;

const NOUN_PREP_RE =
  /\b(?:solution\s+to|solutions\s+to|access\s+to|emphasis\s+on|reason\s+for|interest\s+in|effect\s+on|impact\s+on|answer\s+to|key\s+to|respect\s+for)\b/i;

const NON_GERUND_ING_NOUNS = new Set([
  "morning", "evening", "spring", "building", "wedding", "ceiling",
  "ring", "king", "thing", "something", "nothing", "everything", "anything",
]);

const PREP_FOLLOWING_RE = /\b(?:on|of|in|for|about|at|to)\s+([a-z]{3,})\b/gi;

const TO_PERSIAN_TRAP_RE =
  /\b(?:depend|depends|depended|depending|proud|interested|afraid|fond|tired)\s+to\b|\bproud\s+from\b|\binterested\s+(?:on|about)\b/i;

const BAD_VERB_AFTER_PREP_RE =
  /\b(?:depend|depends|depended|proud|interested)\s+(?:on|of|in)\s+(?:to\s+[a-z]+|learn|win|eat|go|do|make|study|read|write|speak|work|play|get|take|have|help|be|buy|find|use|see|know|run|sleep)\b/i;

const SUBJ_PRON_AFTER_PREP_RE =
  /\b(?:on|of|in|for|about|to|at|with|from)\s+(?:i|he|she|we|they)\b/i;

const PROUD_TO_INF_RE =
  /\bproud\s+to\s+(?:be|have|announce|share|win|help|join)\b/i;

export interface CollocPrepCoreAnalysis {
  hasVerbAdjPrep: boolean;
  hasContextWords: boolean;
  hasNoErrors: boolean;
}

export interface CollocPrepNounGerundAnalysis {
  hasNounPrep: boolean;
  hasPrepGerund: boolean;
  hasNoErrors: boolean;
}

function hasPrepositionPlusGerund(text: string): boolean {
  let match: RegExpExecArray | null;
  const re = new RegExp(PREP_FOLLOWING_RE.source, "gi");
  while ((match = re.exec(text)) !== null) {
    const word = match[1].toLowerCase();
    if (word.endsWith("ing") && word.length >= 5 && !NON_GERUND_ING_NOUNS.has(word)) {
      return true;
    }
  }
  return false;
}

export function detectColloc3PersianToTrap(text: string): boolean {
  return TO_PERSIAN_TRAP_RE.test(text);
}

export function detectColloc3BadVerbAfterPrep(text: string): boolean {
  return BAD_VERB_AFTER_PREP_RE.test(text);
}

export function detectColloc3SubjectPronounAfterPrep(text: string): boolean {
  return SUBJ_PRON_AFTER_PREP_RE.test(text);
}

export function detectColloc3ProudToInfinitive(text: string): boolean {
  return PROUD_TO_INF_RE.test(text);
}

export function hasCollocG3Error(text: string): boolean {
  return (
    detectColloc3PersianToTrap(text) ||
    detectColloc3BadVerbAfterPrep(text) ||
    detectColloc3SubjectPronounAfterPrep(text)
  );
}

/** تحلیل جملهٔ دارای ترکیب فعل/صفت + حرف اضافهٔ ثابت (مثل depend on / proud of / interested in) */
export function analyzeCollocPrepCoreSentence(text: string): CollocPrepCoreAnalysis {
  const clean = text.trim();
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  return {
    hasVerbAdjPrep: VERB_ADJ_PREP_RE.test(clean),
    hasContextWords: wordCount >= 4,
    hasNoErrors: !hasCollocG3Error(clean),
  };
}

/** تحلیل جملهٔ دارای اسم + حرف اضافه و ساختار حرف اضافه + V-ing */
export function analyzeCollocPrepNounGerundSentence(text: string): CollocPrepNounGerundAnalysis {
  const clean = text.trim();
  return {
    hasNounPrep: NOUN_PREP_RE.test(clean),
    hasPrepGerund: hasPrepositionPlusGerund(clean),
    hasNoErrors: !hasCollocG3Error(clean),
  };
}
