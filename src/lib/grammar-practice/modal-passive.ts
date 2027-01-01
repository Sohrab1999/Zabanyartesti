/**
 * تحلیلگر خالص TypeScript برای مبحث `[g12-3-2]` — مجهول افعال ناقص (`Modal Passive`)
 * پایه دوازدهم · `grade-12` (Vision Three — درس ۳، بلوک ۸ و ص ۱۴۹–۱۵۰ جزوه + امتحان نهایی خرداد ۱۴۰۱).
 * شامل فهرست رسمی ۹ فعل ناقص، ۴ تشخیص‌گر خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی آفلاین.
 */

export const MODAL_VERBS_9 = [
  "can", "could", "may", "might", "should", "must", "have to", "has to", "had to",
] as const;

export type ModalPassiveRetrievalAxis =
  | "core-modal-passive"
  | "parallel-and-phrasal"
  | "have-to-and-neg-question";

const MODAL_CORE = "(?:can|could|may|might|should|must|will|would|ought\\s+to|(?:have|has|had)\\s+to)";
const MODAL_NEG = "(?:can(?:not|'t)|couldn't|may\\s+not|might\\s+not|should(?:n't|\\s+not)|must(?:n't|\\s+not)|don't\\s+have\\s+to|doesn't\\s+have\\s+to|didn't\\s+have\\s+to)";
const ANY_MODAL = `(?:${MODAL_NEG}|${MODAL_CORE}(?:\\s+not)?)`;

const PP_CORE =
  "(?:found|built|given|done|put|called|used|saved|installed|protected|cleaned|painted|collected|recycled|repaired|paid|sold|written|told|opened|closed|seen|taken|made|kept|checked|solved|sent|reduced|generated|watched|stopped|visited|learned|learnt|[a-z]{3,}ed)";

const V1_TRAP =
  "(?:find|build|give|do|call|use|save|install|protect|clean|paint|collect|recycle|repair|pay|sell|write|tell|open|close|see|take|make|keep|check|solve|send|reduce|generate|watch|stop|visit|learn)";

const PASSIVE_RECIPIENT_SUBJECT =
  "(?:information|dictionary|discussion|apartments?|houses?|something|parents|bill|energy|solar\\s+panels?|bottles?|rooms?|tickets|rules|water|electricity|lights?|cars?|books?|problems?|environment|animals?|work|waste|rubbish|garbage)";

const MISSING_BE_RE = new RegExp(
  `\\b(${ANY_MODAL})\\s+(?:not\\s+)?(found|built|given|done|called|used|saved|installed|protected|cleaned|painted|collected|recycled|repaired|paid|sold|written|told|opened|closed|seen|taken|made|kept|checked|solved|sent|reduced|generated|watched|stopped|visited|learned|learnt)\\b`,
  "i",
);

const V1_AFTER_BE_RE = new RegExp(`\\b(${ANY_MODAL}\\s+be\\s+${V1_TRAP})\\b`, "i");
const PARALLEL_V1_TRAP_RE = new RegExp(
  `\\b(${ANY_MODAL}\\s+be\\s+${PP_CORE}\\s+and\\s+${V1_TRAP})\\b`,
  "i",
);

const ACTIVE_FOR_PASSIVE_RE = new RegExp(
  `\\b(${PASSIVE_RECIPIENT_SUBJECT}[^.!?,;]{0,36}\\s+${ANY_MODAL}\\s+${V1_TRAP})(?!\\s+be\\b)`,
  "i",
);

const WRONG_MODAL_MEANING_PATTERNS: readonly RegExp[] = [
  /\b(can\s*not|cannot|may\s+not)\s+watch\b.*\bharmful\b/i,
  /\b(can|may)\s+be\s+put\s+an\s+end\s+to\b.*\bserious\b/i,
];

const CORE_PASSIVE_RE = new RegExp(`\\b${ANY_MODAL}\\s+be\\s+${PP_CORE}\\b`, "i");
const PARALLEL_PASSIVE_RE = new RegExp(`\\b${ANY_MODAL}\\s+be\\s+${PP_CORE}\\s+and\\s+${PP_CORE}\\b`, "i");
const PHRASAL_PASSIVE_RE = new RegExp(
  `\\b${ANY_MODAL}\\s+be\\s+(?:put\\s+an\\s+end\\s+to|taken\\s+care\\s+of|looked\\s+after|turned\\s+(?:off|on|down)|switched\\s+off|dealt\\s+with|paid\\s+attention\\s+to|relied\\s+on|used\\s+up)\\b`,
  "i",
);
const HAVE_TO_PASSIVE_RE = new RegExp(`\\b(?:have|has|had)\\s+to\\s+be\\s+${PP_CORE}\\b`, "i");
const NEG_MODAL_PASSIVE_RE = new RegExp(`\\b${MODAL_NEG}\\s+be\\s+${PP_CORE}\\b`, "i");
const QUESTION_MODAL_PASSIVE_RE = new RegExp(
  `^(?:(?:why|when|where|how|what)\\s+)?(?:can|could|may|might|should|must|will|would)\\s+[a-z][a-z\\s'-]{1,36}\\s+be\\s+${PP_CORE}\\b.*\\?$`,
  "i",
);

/** ۱. تشخیص حذف `be` میان فعل ناقص و شکل سوم (`must found`, `can written`, `should called`). */
export function detectMissingBeInModalPassive(text: string): string | null {
  const m = text.trim().match(MISSING_BE_RE);
  return m ? m[0] : null;
}

/** ۲. تشخیص شکل ساده (`V1`) پس از `Modal + be` یا پس از `and` در ساختار موازی (`could be build`, `be built and give`). */
export function detectV1InsteadOfPpAfterModalBe(text: string): string | null {
  const t = text.trim();
  const par = t.match(PARALLEL_V1_TRAP_RE);
  if (par) return par[1];
  const m = t.match(V1_AFTER_BE_RE);
  return m ? m[1] : null;
}

/** ۳. تشخیص کاربرد معلوم فعل ناقص برای فاعل پذیرندهٔ عمل (`information can find`, `something must do`). */
export function detectActiveForPassiveModal(text: string): string | null {
  const t = text.trim();
  if (CORE_PASSIVE_RE.test(t) || QUESTION_MODAL_PASSIVE_RE.test(t)) return null;
  const m = t.match(ACTIVE_FOR_PASSIVE_RE);
  return m ? m[1] : null;
}

/** ۴. تشخیص ناهماهنگی معنایی فعل ناقص در بافت صریح توصیه یا الزام. */
export function detectWrongModalMeaning(text: string): string | null {
  const t = text.trim();
  for (const re of WRONG_MODAL_MEANING_PATTERNS) {
    const m = t.match(re);
    if (m) return m[0];
  }
  return null;
}

/** اعتبارسنجی ساختاری ۳ محور بازیابی آفلاین `g12-3-2`. */
export function detectValidModalPassiveSentence(text: string, axis: ModalPassiveRetrievalAxis): boolean {
  const t = text.trim();
  if (t.split(/\s+/).filter(Boolean).length < 5) return false;
  if (detectMissingBeInModalPassive(t) || detectV1InsteadOfPpAfterModalBe(t)) return false;

  if (axis === "core-modal-passive") return CORE_PASSIVE_RE.test(t) && !detectActiveForPassiveModal(t);
  if (axis === "parallel-and-phrasal") return PARALLEL_PASSIVE_RE.test(t) || PHRASAL_PASSIVE_RE.test(t);
  return HAVE_TO_PASSIVE_RE.test(t) || NEG_MODAL_PASSIVE_RE.test(t) || QUESTION_MODAL_PASSIVE_RE.test(t);
}
