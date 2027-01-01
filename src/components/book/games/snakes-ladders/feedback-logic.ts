/**
 * منطق خالص بازخورد آموزشی، آماده‌سازی متن صوتی (SpeakButton) و ثبت اشتباهات مسابقه — گام ۴.۲ و ۴.۳.
 */

import type { QuizQuestionSeed } from "@/data/types";
import { cleanHeadword } from "@/lib/word-clean";
import type { MatchMistake, Mode } from "./types";

/** مدت مکث استاندارد خواندن توضیح خطا (میلی‌ثانیه) — قابل رد شدن با دکمهٔ ادامه یا Enter/Space */
export const WRONG_FEEDBACK_DELAY_MS = 2500;
export const WRONG_PLAIN_DELAY_MS = 1200;

const LATIN_RE = /[A-Za-z]{2,}/;
const BLANK_RE = /_{2,}|\.{3,}/g;

/** آیا متن دارای عبارت انگلیسی معنادار برای پخش با موتور تلفظ صوتی است؟ */
export function hasSpeakableEnglish(text: string): boolean {
  return LATIN_RE.test(text);
}

/**
 * آماده‌سازی متن سؤال برای موتور تلفظ صوتی:
 * جای خالی «________» در صورت موجود بودن پاسخِ آشکارشده با خود پاسخ جایگزین می‌شود،
 * و پیش از پاسخ به مکث کوتاه «...» تبدیل می‌شود تا TTS آن را تمیز بخواند.
 */
export function formatQuestionSpeechText(prompt: string, fillAnswer?: string): string {
  const replacement = fillAnswer && fillAnswer.trim().length > 0 ? fillAnswer.trim() : ", ";
  return prompt.replace(BLANK_RE, replacement).replace(/\s+/g, " ").trim();
}

/**
 * استخراج نکتهٔ آموزشی فارسی برای سؤال پس از پاسخ غلط:
 * اولویت نخست با `q.explanation` است؛ در صورت نبود آن برای سؤالات واژگان،
 * معنی فارسی واژهٔ صحیح از واژه‌نامهٔ کتاب استخراج می‌شود.
 */
export function resolveQuestionFeedbackNote(
  q: Pick<QuizQuestionSeed, "category" | "options" | "answer" | "explanation">,
  vocabMeanings?: ReadonlyMap<string, string>,
): string | null {
  const direct = q.explanation?.trim();
  if (direct) return direct;
  if (q.category !== "vocabulary" || !vocabMeanings) return null;
  const answerRaw = q.options[q.answer] ?? "";
  const key = cleanHeadword(answerRaw).toLowerCase();
  if (!key) return null;
  const meaning = vocabMeanings.get(key)?.trim();
  return meaning ? `معنی «${answerRaw.trim()}»: ${meaning}` : null;
}

/**
 * محاسبهٔ مدت مکث پس از پاسخ غلط انسان:
 * - در حالت تک‌نفره (یا هرگاه توضیح فارسی وجود داشته باشد): ۲.۵ ثانیه (قابل رد شدن با «ادامه»)
 * - در غیر این صورت: ۱.۲ ثانیه برای حفظ ریتم سریع مسابقه.
 */
export function getWrongFeedbackDelayMs(mode: Mode, hasExplanation: boolean): number {
  if (hasExplanation || mode === "bot") return WRONG_FEEDBACK_DELAY_MS;
  return WRONG_PLAIN_DELAY_MS;
}

/** ساخت رکورد استاندارد خطای مسابقه برای نمایش در پنل «مرور اشتباهات» (`DoneView`) */
export function createMatchMistake(params: {
  q: QuizQuestionSeed;
  qNum: number;
  pickedIdx: number;
  playerName: string;
  explanation?: string | null;
}): MatchMistake {
  const { q, qNum, pickedIdx, playerName, explanation } = params;
  return {
    qNum,
    playerName,
    prompt: q.text,
    chosen: q.options[pickedIdx] ?? "",
    correct: q.options[q.answer] ?? "",
    explanation: explanation?.trim() || undefined,
    category: q.category,
    lesson: q.lesson,
  };
}

/** افزودن خطا به فهرست اشتباهات مسابقه بدون ایجاد تکرار یکسان برای همان سؤال و همان بازیکن */
export function appendMatchMistake(
  list: readonly MatchMistake[],
  entry: MatchMistake,
): MatchMistake[] {
  const duplicate = list.some(
    (m) =>
      m.prompt === entry.prompt &&
      m.correct === entry.correct &&
      m.chosen === entry.chosen &&
      m.playerName === entry.playerName,
  );
  if (duplicate) return [...list];
  return [...list, entry];
}

/** محاسبهٔ تعداد ستاره‌های پایان مسابقه (۱ تا ۳) بر اساس سفر روی تخته */
export function computeMatchStars(journey: { up: number; down: number; shieldsUsed?: number }, winnerStars: number): number {
  const score = journey.up - journey.down + winnerStars + (journey.shieldsUsed ?? 0);
  return score >= 3 ? 3 : score >= 1 ? 2 : 1;
}
