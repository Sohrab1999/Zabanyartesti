export interface DialogueLineLike {
  speaker: string;
}

/** نرمال‌سازی نام گوینده برای مقایسهٔ بدون حساسیت به حروف بزرگ/کوچک و فاصله‌های اضافه */
export function normalizeSpeakerName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/** استخراج فهرست یکتای گویندگان مکالمه به ترتیب اولین حضور (پشتیبانی از ۲ تا N گوینده) */
export function extractUniqueSpeakers(lines: readonly DialogueLineLike[]): string[] {
  const seen = new Set<string>();
  const speakers: string[] = [];
  for (const line of lines) {
    const raw = line.speaker?.trim();
    if (!raw) continue;
    const norm = normalizeSpeakerName(raw);
    if (!seen.has(norm)) {
      seen.add(norm);
      speakers.push(raw);
    }
  }
  return speakers;
}

/**
 * تبدیل شناسهٔ انتخاب‌شدهٔ نقش (`all` | `first` | `second` | `speaker:<name>`)
 * به نام نرمال‌شدهٔ گویندهٔ هدف (یا `null` در حالت شنیدن همه).
 */
export function resolveSelectedSpeakerNorm(
  roleSelection: string,
  uniqueSpeakers: readonly string[],
): string | null {
  if (!roleSelection || roleSelection === "all") return null;
  if (roleSelection === "first") {
    return uniqueSpeakers[0] ? normalizeSpeakerName(uniqueSpeakers[0]) : null;
  }
  if (roleSelection === "second") {
    return uniqueSpeakers[1] ? normalizeSpeakerName(uniqueSpeakers[1]) : null;
  }
  if (roleSelection.startsWith("speaker:")) {
    const target = normalizeSpeakerName(roleSelection.slice("speaker:".length));
    return uniqueSpeakers.some((s) => normalizeSpeakerName(s) === target) ? target : null;
  }
  const direct = normalizeSpeakerName(roleSelection);
  return uniqueSpeakers.some((s) => normalizeSpeakerName(s) === direct) ? direct : null;
}

/** تشخیص دقیق نوبت گفتار کاربر بر اساس نام واقعی گوینده (به‌جای فرض شکنندهٔ زوج/فرد) */
export function isSpeakerRoleTurn(
  lineSpeaker: string,
  roleSelection: string,
  uniqueSpeakers: readonly string[],
): boolean {
  const targetNorm = resolveSelectedSpeakerNorm(roleSelection, uniqueSpeakers);
  if (!targetNorm) return false;
  return normalizeSpeakerName(lineSpeaker) === targetNorm;
}

/** شاخص پایدار گوینده برای چیدمان حباب دیالوگ بر اساس نام گوینده */
export function getSpeakerAlignmentIndex(
  lineSpeaker: string,
  uniqueSpeakers: readonly string[],
): number {
  const norm = normalizeSpeakerName(lineSpeaker);
  const idx = uniqueSpeakers.findIndex((s) => normalizeSpeakerName(s) === norm);
  return idx >= 0 ? idx : 0;
}
