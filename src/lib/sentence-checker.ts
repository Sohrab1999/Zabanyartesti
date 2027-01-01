import { normalizeBookId } from "@/app/api/_lib/book";
import { loadBookData } from "@/data/books/registry";
import {
  containsTargetWord,
  resolveInflectedVerbAfterModal,
} from "@/lib/sentence-grammar-rules";

export { containsTargetWord } from "@/lib/sentence-grammar-rules";

export interface SentenceCheckInput {
  sentence: string;
  word?: string;
  book?: { id?: string; title?: string; grade?: string };
}

export interface SentenceCheckPayload {
  valid: boolean;
  score: number;
  feedbackFa: string;
  correctedSentence: string;
  grammarTipFa: string;
  bookExample?: string;
}

const THIRD_PERSON_FIXES: Record<string, string> = {
  go: "goes", have: "has", do: "does", make: "makes", take: "takes",
  want: "wants", like: "likes", need: "needs", work: "works", live: "lives",
};

const DIDNT_PAST_FIXES: Record<string, string> = {
  went: "go", saw: "see", came: "come", ate: "eat",
  took: "take", made: "make", bought: "buy", wrote: "write",
};

export async function evaluateSentenceLocally(
  input: SentenceCheckInput,
): Promise<SentenceCheckPayload> {
  const raw = input.sentence.replace(/\s+/g, " ").trim();
  const target = (input.word ?? "").trim();
  const bookId = normalizeBookId(input.book?.id);
  const bookData = await loadBookData(bookId);

  const vocabEntry = target
    ? bookData?.vocab.all.find((v) => v.word.toLowerCase() === target.toLowerCase()) ??
      bookData?.vocab.all.find((v) => v.word.toLowerCase().includes(target.toLowerCase()))
    : undefined;

  let corrected = raw;
  const issues: string[] = [];
  let tip =
    "ساختار جمله (فاعل + فعل + ادامهٔ جمله) را همیشه با حرف بزرگ در ابتدا و علامت نگارشی در انتها کامل کن.";

  const wordTokens = raw.split(/\s+/).filter(Boolean);
  if (wordTokens.length < 3) {
    issues.push("جمله خیلی کوتاه است؛ یک جملهٔ کامل انگلیسی حداقل به فاعل، فعل و ادامهٔ معنایی نیاز دارد.");
  }

  const hasTarget = !target || containsTargetWord(raw, target);
  if (target && !hasTarget) {
    issues.push(
      `واژهٔ هدف «${target}»${vocabEntry ? ` (${vocabEntry.meaning})` : ""} در جمله دیده نشد.`,
    );
  }

  if (/(^|\s)i(\s|$|')/.test(corrected)) {
    corrected = corrected.replace(/(^|\s)i(\s|$|')/g, "$1I$2");
    issues.push("ضمیر «I» (من) در انگلیسی همیشه با حرف بزرگ نوشته می‌شود.");
    tip = "در نگارش انگلیسی، ضمیر «I» در هر جای جمله باشد باید بزرگ (Capital) نوشته شود.";
  }

  corrected = corrected.replace(
    /\b(he|she|it)\s+(go|have|do|make|take|want|like|need|work|live)\b/gi,
    (_match, subj: string, verb: string) => {
      const fixed = THIRD_PERSON_FIXES[verb.toLowerCase()] ?? `${verb}s`;
      issues.push(`بعد از «${subj}» در زمان حال ساده باید از «${fixed}» استفاده شود.`);
      tip = "در زمان حال ساده (Simple Present)، برای فاعل‌های سوم‌شخص مفرد (he / she / it) فعل به s/es نیاز دارد.";
      return `${subj} ${fixed}`;
    },
  );

  corrected = corrected.replace(
    /\b(can|will|must|should|could|would)\s+([a-z]+)\b/gi,
    (full, modal: string, nextWord: string) => {
      const baseVerb = resolveInflectedVerbAfterModal(nextWord);
      if (!baseVerb || baseVerb === nextWord.toLowerCase()) return full;
      issues.push(`بعد از فعل ناقص «${modal}» شکل سادهٔ فعل («${baseVerb}») می‌آید.`);
      tip = "بعد از افعال کمکی/ناقص (can, will, should, must) همیشه شکل پایه و سادهٔ فعل بدون پسوند می‌آید.";
      return `${modal} ${baseVerb}`;
    },
  );

  corrected = corrected.replace(
    /\b(didn't|did not)\s+(went|saw|came|ate|took|made|bought|wrote)\b/gi,
    (_m, neg: string, pastVerb: string) => {
      const base = DIDNT_PAST_FIXES[pastVerb.toLowerCase()] ?? pastVerb;
      issues.push(`بعد از «${neg}» باید شکل سادهٔ فعل («${base}») بیاید، نه گذشته.`);
      tip = "وقتی از didn't استفاده می‌کنی، بارِ زمان گذشته روی did است و فعل اصلی به شکل ساده برمی‌گردد.";
      return `${neg} ${base}`;
    },
  );

  if (corrected.length > 0 && /^[a-z]/.test(corrected)) {
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
  }
  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    corrected = `${corrected}.`;
  }

  const valid = wordTokens.length >= 3 && hasTarget && issues.length === 0;
  const score = Math.max(
    25,
    100 - (wordTokens.length < 3 ? 35 : 0) - (!hasTarget ? 35 : 0) - issues.length * 15,
  );

  const meaningNote = vocabEntry ? ` («${vocabEntry.word}» به معنی «${vocabEntry.meaning}»)` : "";
  const feedbackFa = valid
    ? `آفرین! جمله‌ات از نظر ساختار و کاربرد واژه${meaningNote} کاملاً درست و طبیعی است.`
    : issues.join(" ") || `جمله‌ات نیاز به یک اصلاح کوچک نگارشی دارد${meaningNote}.`;

  const dictEntry = target
    ? bookData?.dictionary.find((d) => d.word.toLowerCase() === target.toLowerCase())
    : undefined;
  const bookExample =
    dictEntry?.examples[0]?.trim() ||
    (target ? `Our teacher used "${target}" in an example during the lesson.` : undefined);

  return {
    valid,
    score,
    feedbackFa,
    correctedSentence: corrected,
    grammarTipFa: tip,
    ...(bookExample ? { bookExample } : {}),
  };
}
