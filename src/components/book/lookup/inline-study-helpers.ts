import { cleanHeadword } from "@/lib/word-clean";

export interface NoteStarterChip {
  id: string;
  label: string;
  prefix: string;
}

/** چیپ‌های شروع سریع برای کاهش اصطکاک یادداشت‌برداری شخصی */
export const NOTE_STARTER_CHIPS: readonly NoteStarterChip[] = [
  { id: "mnemonic", label: "ترفند حفظ", prefix: "ترفند حفظ: " },
  { id: "exam", label: "نکته امتحانی", prefix: "نکته امتحانی: " },
  { id: "family", label: "هم‌خانواده", prefix: "هم‌خانواده: " },
];

/**
 * افزودن پیشوند چیپ یادداشت بدون تکرار و با رعایت سقف طول مجاز
 */
export function appendNoteChip(current: string, prefix: string, maxLen: number): string {
  const safeMax = Math.max(0, Math.floor(maxLen));
  const trimmed = current.trimEnd();
  if (trimmed.includes(prefix.trim())) {
    return current.slice(0, safeMax);
  }
  const combined = trimmed.length === 0 ? prefix : `${trimmed}\n${prefix}`;
  return combined.slice(0, safeMax);
}

type PosCategory = "verb" | "adj" | "noun" | "adv" | "other";

function resolvePosCategory(rawWord: string, explicitPos?: string): PosCategory {
  const hint = `${explicitPos ?? ""} ${rawWord}`.toLowerCase();
  if (/\badv\.?\b|adverb/.test(hint)) return "adv";
  if (/\badj\.?\b|adjective/.test(hint)) return "adj";
  if (/\b(?:v\.?|verb)\b/.test(hint)) return "verb";
  if (/\b(?:n\.?|noun)\b/.test(hint)) return "noun";
  return "other";
}

/**
 * تولید ۳ قالب جمله‌سازی واقعی و کاربردی بر اساس نقش دستوری (`pos`) واژهٔ هدف
 * (به‌جای متاجمله‌های تکراری برای کاهش اصطکاک تایپ و تمرین کاربرد واقعی در بافت)
 */
export function buildSentenceStarters(rawWord: string, pos?: string): string[] {
  const w = (cleanHeadword(rawWord) || rawWord).trim();
  if (!w) return [];

  const category = resolvePosCategory(rawWord, pos);
  if (category === "verb") {
    return [
      `We should ${w} carefully in this situation.`,
      `Students need to ${w} together to get better results.`,
      `I want to ${w} more during the weekend.`,
    ];
  }
  if (category === "adj") {
    return [
      `This is a very ${w} topic in our daily life.`,
      `We noticed something ${w} on our way to school.`,
      `Many people believe this situation is quite ${w}.`,
    ];
  }
  if (category === "noun") {
    return [
      `Every student should care about ${w} in daily life.`,
      `Our teacher talked about ${w} during the lesson.`,
      `Understanding ${w} can help us in the future.`,
    ];
  }
  if (category === "adv") {
    return [
      `Please listen ${w} when the teacher explains the lesson.`,
      `They finished the whole project ${w} before sunset.`,
      `We should always act ${w} around other people.`,
    ];
  }
  return [
    `Our teacher explained ${w} with a clear example in class.`,
    `We talked about ${w} with our friends after school.`,
    `You can notice ${w} in many real-life situations.`,
  ];
}

/**
 * درج هوشمند واژه هدف در فیلد جمله‌سازی با مدیریت خودکار فاصله (Spacing)
 */
export function insertWordIntoSentence(
  currentSentence: string,
  rawWord: string,
  maxLen = 240,
): string {
  const w = (cleanHeadword(rawWord) || rawWord).trim();
  if (!w) return currentSentence.slice(0, maxLen);
  const trimmed = currentSentence.trimEnd();
  const next = trimmed.length === 0 ? `${w} ` : `${trimmed} ${w} `;
  return next.replace(/\s{2,}/g, " ").slice(0, maxLen);
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/**
 * تبدیل عدد سرعت پخش صوت به برچسب خوانای فارسی (مثلاً 0.9 → «۰٫۹×» و 1 → «۱×»)
 */
export function formatSpeedLabelFa(speed: number): string {
  const safe = Number.isFinite(speed) && speed > 0 ? speed : 1;
  const formatted = Number.isInteger(safe) ? String(safe) : String(Number(safe.toFixed(2)));
  const fa = formatted
    .replace(".", "٫")
    .replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)] ?? d);
  return `${fa}×`;
}
