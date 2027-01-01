/**
 * واژگان‌نامه و تحلیلگر خالصِ آفلاین معلوم و مجهول پایه دوازدهم (`grade-12:g12-1-1` — صفحات ۲۶ تا ۳۵).
 * حفاظت آموزشی صریح: فعل متعدی `understand` عمداً از جدول ۲۸ فعل لازم کنار گذاشته شده و `die` یکتاسازی شده است.
 */

export const INTRANSITIVE_VERBS_28: ReadonlySet<string> = new Set([
  "arrive", "occur", "happen", "sleep", "laugh", "come", "sit", "stand",
  "walk", "fall", "remain", "seem", "belong", "take place", "cough", "die",
  "live", "cry", "wait", "talk", "smile", "rain", "snow", "appear",
  "disappear", "last", "rise", "exist",
]);

export const DITRANSITIVE_VERBS_16: ReadonlySet<string> = new Set([
  "ask", "teach", "get", "bring", "give", "promise", "borrow", "tell",
  "buy", "make", "offer", "cook", "lend", "show", "send", "pay",
]);

export const PRONOUN_SUBJECT_TO_OBJECT: Readonly<Record<string, string>> = {
  i: "me", you: "you", he: "him", she: "her", it: "it", we: "us", they: "them",
};

export const COMMON_IRREGULAR_PP: Readonly<Record<string, string>> = {
  write: "written", see: "seen", break: "broken", eat: "eaten", take: "taken",
  give: "given", teach: "taught", meet: "met", make: "made", build: "built",
  find: "found", buy: "bought", send: "sent", speak: "spoken", do: "done",
  learn: "learnt", lose: "lost", leave: "left", drive: "driven", know: "known",
  read: "read", tell: "told", show: "shown", pay: "paid", understand: "understood",
};

const INTRANSITIVE_PP_LIST =
  "happened|occurred|taken\\s+place|arrived|died|appeared|disappeared|fallen|risen|slept|sat|stood|belonged|lasted|existed|remained|seemed|coughed|laughed|cried|lived|walked|talked|smiled|waited|rained|snowed|come";

const INTRANSITIVE_ACTIVE_LIST =
  "happens?|happened|occurs?|occurred|takes?\\s+place|took\\s+place|taken\\s+place|arrives?|arrived|dies?|died|appears?|appeared|disappears?|disappeared|falls?|fell|fallen|rises?|rose|risen|sleeps?|slept|sits?|sat|stands?|stood|belongs?|belonged|lasts?|lasted|exists?|existed|remains?|remained|seems?|seemed|coughs?|coughed|laughs?|laughed|cries?|cried|lives?|lived|walks?|walked|talks?|talked|smiles?|smiled|waits?|waited|rains?|rained|snows?|snowed";

const IRREGULAR_PP_LIST =
  "written|seen|broken|eaten|taken|given|taught|met|made|built|found|bought|sent|spoken|done|learnt|learned|lost|left|driven|known|read|told|shown|paid|understood|put|cut|shut|kept|held|brought|caught|chosen|drawn|forgotten|grown|heard|hidden|paid|run|sold|spent|stolen|sung|won";

const PP_TOKEN = `(?:${IRREGULAR_PP_LIST}|[a-z]{3,}ed)`;
const OPT_ADV = "(?:(?:not|never|just|already|always|often|rapidly|carefully|quickly|slowly|easily|recently|well|properly)\\s+)*";

const INTRANSITIVE_PASSIVE_RE = new RegExp(
  `\\b(?:am|is|are|was|were|be|been|being|get|gets|got)\\s+${OPT_ADV}(?:${INTRANSITIVE_PP_LIST})\\b`,
  "i",
);

const MODAL_MISSING_BE_RE = new RegExp(
  `\\b(?:will|won't|would|wouldn't|can|can't|could|couldn't|may|might|should|shouldn't|must|mustn't|going\\s+to)\\s+(?:not\\s+)?(?:${IRREGULAR_PP_LIST}|cleaned|typed|called|finished|washed|opened|locked|solved|recorded|translated|covered|destroyed|added|studied|posted|fixed|painted|repaired)\\b`,
  "i",
);

const BE_PLUS_BASE_VERB_RE =
  /\b(?:am|is|are|was|were)\s+(?:not\s+)?(?:make|write|eat|build|speak|send|give|take|break|clean|finish|open|do|wash|type|solve|buy|find|teach|meet)\b/i;

const PRONOUN_CASE_START_RE =
  /^\s*(?:him|her|them|me|us)\s+(?:am|is|are|was|were|will|won't|has|have|had|should|must|can|could|may|might|got)\b/i;

const PRONOUN_CASE_AFTER_BY_RE = /\bby\s+(?:he|she|they|i|we)\b/i;

const BY_INSTRUMENT_RE = /\b(?:covered|filled)\s+by\s+(?:the\s+)?(?:snow|smoke|water|ice|dust|mud|sand|fog|leaves)\b/i;

const QUESTION_TWO_AUX_RE =
  /^\s*(?:(?:where|when|why|how|what)\s+)?(?:(?:have|has|had)\s+been|(?:will|would|should|must|can|could|may|might)\s+be|(?:am|is|are|was|were)\s+being)\s+(?!there\b)[a-z]+/i;

const PASSIVE_VING_RE =
  /\b(?:am|is|are|was|were|been)\s+(?:forced|made|expected|asked|told|allowed|advised|ordered|supposed|permitted)\s+[a-z]{3,}ing\b/i;

const VALID_COMPOUND_PASSIVE_RE = new RegExp(
  `\\b(?:(?:am|is|are|was|were)(?:\\s+not|n't)?\\s+${OPT_ADV}being\\s+${OPT_ADV}${PP_TOKEN}|(?:have|has|had)(?:\\s+not|n't)?\\s+${OPT_ADV}been\\s+${OPT_ADV}${PP_TOKEN}|(?:will|won't|would|wouldn't|can|can't|could|couldn't|may|might|should|shouldn't|must|mustn't|going\\s+to)\\s+(?:not\\s+)?be\\s+${OPT_ADV}${PP_TOKEN})\\b`,
  "i",
);

const VALID_INTRANSITIVE_ACTIVE_RE = new RegExp(`\\b(?:${INTRANSITIVE_ACTIVE_LIST})\\b`, "i");

const VALID_SPECIAL_PASSIVE_RE = new RegExp(
  [
    `\\b(?:covered|filled)\\s+with\\s+[a-z]+`,
    `\\b(?:like|love|hate|enjoy|avoid|mind|without|to|of|for|about|in|on|at|after|before)\\s+being\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\bto\\s+be\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\b(?:am|is|are|was|were|been)\\s+(?:forced|made|expected|asked|told|allowed|advised|ordered|supposed|permitted)\\s+to\\s+[a-z]{2,}\\b`,
    `\\blet\\s+[a-z\\s']{2,35}\\s+be\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\bmustn't\\s+be\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\bmust\\s+not\\s+be\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\bby\\s+whom\\s+(?:am|is|are|was|were|has|have|had|will|would|should|must|can|could)\\b`,
    `^\\s*(?:(?:where|when|why|how)\\s+)?(?:am|is|are|was|were|have|has|had|will|would|should|must|can|could)\\s+[a-z][a-z\\s']{1,35}\\s+${OPT_ADV}(?:being|been|be)\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `^\\s*who\\s+(?:is|are|was|were|has\\s+been|will\\s+be)\\s+${OPT_ADV}${PP_TOKEN}\\b`,
    `\\b(?:get|gets|got)\\s+(?:lost|hurt|broken|married|dressed|injured|killed|stuck|caught)\\b`,
  ].join("|"),
  "i",
);

export function detectIntransitivePassivized(text: string): string | null {
  return text.match(INTRANSITIVE_PASSIVE_RE)?.[0] ?? null;
}

export function detectMissingBeBeingBeen(text: string): string | null {
  return text.match(MODAL_MISSING_BE_RE)?.[0] ?? text.match(BE_PLUS_BASE_VERB_RE)?.[0] ?? null;
}

export function detectPassivePronounCaseError(text: string): string | null {
  return text.match(PRONOUN_CASE_START_RE)?.[0]?.trim() ?? text.match(PRONOUN_CASE_AFTER_BY_RE)?.[0] ?? null;
}

export function detectByInsteadOfWithInstrument(text: string): string | null {
  return text.match(BY_INSTRUMENT_RE)?.[0] ?? null;
}

export function detectQuestionMovesTwoAux(text: string): string | null {
  return text.match(QUESTION_TWO_AUX_RE)?.[0]?.trim() ?? null;
}

export function detectPassiveFollowedByVingError(text: string): string | null {
  return text.match(PASSIVE_VING_RE)?.[0] ?? null;
}

export function detectValidCompoundPassive(text: string): boolean {
  return VALID_COMPOUND_PASSIVE_RE.test(text) && !detectIntransitivePassivized(text) && !detectMissingBeBeingBeen(text);
}

export function detectValidIntransitiveActive(text: string): boolean {
  return VALID_INTRANSITIVE_ACTIVE_RE.test(text) && !detectIntransitivePassivized(text);
}

export function detectValidSpecialPassive(text: string): boolean {
  return (
    VALID_SPECIAL_PASSIVE_RE.test(text) &&
    !detectIntransitivePassivized(text) &&
    !detectQuestionMovesTwoAux(text) &&
    !detectByInsteadOfWithInstrument(text) &&
    !detectPassiveFollowedByVingError(text)
  );
}
