import type { Conversation, ConversationLine, Reading } from "@/data/types";

export interface ResolvedConversationsResult {
  conversations: Conversation[];
  isSynthesized: boolean;
}

/**
 * شکستن یک متن انگلیسی و ترجمهٔ فارسی به جملات کوتاه متناظر برای ساخت دیالوگ دو نفره
 */
function extractParagraphTurns(
  enText: string,
  faText: string,
): { en: string; fa: string }[] {
  const enSentences = enText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 10 && s.length <= 180);
  const faSentences = faText
    .split(/(?<=[.!?؟۔])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (enSentences.length === 0) return [];

  if (enSentences.length === 1) {
    return [{ en: enSentences[0], fa: faText.trim() }];
  }

  return enSentences.slice(0, 6).map((en, idx) => ({
    en,
    fa: faSentences[idx] ?? (idx === 0 ? faText.trim() : ""),
  }));
}

/**
 * ساخت دیالوگ‌های تمرینی دو نفره از روی `readings` برای کتاب‌هایی که مکالمهٔ استاتیک ندارند
 * (`collocations` و ۴ کتاب داستانی `hill-*`):
 * - اگر ریدینگ دارای `exercise.items` (پرسش و پاسخ داستان) باشد، دیالوگ پرسشگر و پاسخ‌گو می‌سازد.
 * - در غیر این صورت، جملات پاراگراف‌ها را بین دو هم‌مکالمه (`Partner A` و `Partner B`) تقسیم می‌کند.
 */
export function synthesizeConversationsFromReadings(
  readings: Reading[],
  maxCount = 50,
): Conversation[] {
  const out: Conversation[] = [];

  for (const r of readings.slice(0, maxCount)) {
    const lines: ConversationLine[] = [];

    if (r.exercise && r.exercise.items.length >= 2) {
      for (const item of r.exercise.items.slice(0, 5)) {
        lines.push({
          speaker: "Questioner",
          en: item.en,
          fa: item.fa,
        });
        lines.push({
          speaker: "Storyteller",
          en: item.answerEn,
          fa: item.answerFa,
        });
      }
    } else {
      const turns: { en: string; fa: string }[] = [];
      for (const p of r.paragraphs) {
        turns.push(...extractParagraphTurns(p.en, p.fa));
        if (turns.length >= 8) break;
      }
      for (let i = 0; i < Math.min(turns.length, 8); i++) {
        lines.push({
          speaker: i % 2 === 0 ? "Speaker A" : "Speaker B",
          en: turns[i].en,
          fa: turns[i].fa,
        });
      }
    }

    if (lines.length >= 2) {
      out.push({
        id: `synth-conv-${r.id}`,
        lesson: r.lesson,
        title: `${r.title} (Dialogue Practice)`,
        titleFa: `تمرین مکالمه: ${r.titleFa}`,
        source: `${r.source} — اقتباس مکالمه‌ای`,
        intro: r.paragraphs[0]
          ? {
              en: r.paragraphs[0].en.split(/(?<=[.!?])\s+/)[0] ?? r.title,
              fa: "جملات کلیدی این درس به شکل گفت‌وگوی دو نفره برای تمرین روخوانی و نقش‌آفرینی تنظیم شده‌اند.",
            }
          : undefined,
        lines,
      });
    }
  }

  return out;
}

/** تشخیص این‌که آیا لیست مکالمات از روی ریدینگ‌ها سنتز شده است (`synth-conv-*`) یا مکالمهٔ بومی کتاب است */
export function isSynthesizedConversationList(conversations: Conversation[]): boolean {
  return conversations.length > 0 && conversations.every((c) => c.id.startsWith("synth-conv-"));
}

/**
 * تضمین وجود لیست مکالمه در تمام ۱۱ کتاب (مکالمات اصلی کتاب یا دیالوگ‌های استخراج‌شده از متن‌ها)
 */
export function resolveBookConversations(
  conversations: Conversation[],
  readings: Reading[],
): ResolvedConversationsResult {
  if (conversations && conversations.length > 0) {
    return {
      conversations,
      isSynthesized: isSynthesizedConversationList(conversations),
    };
  }
  return {
    conversations: synthesizeConversationsFromReadings(readings),
    isSynthesized: true,
  };
}
