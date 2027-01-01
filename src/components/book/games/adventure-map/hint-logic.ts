/**
 * hint-logic — منطق خالص یادگار «قطب‌نمای سرنخ» (`hint_compass`) در هر ۴ نوع چالش.
 * بدون عارضهٔ جانبی (Pure Function) تا با `node:test` به‌صورت قطعی تست شود.
 */

import type { ChallengeState } from "./types";

export interface ApplyHintResult {
  next: ChallengeState;
  applied: boolean;
  /** اگر جای‌گذاری حرف درست در مرحلهٔ حروف جابه‌جا باعث تکمیل کامل واژه شد */
  autoCompleted: boolean;
  messageFa: string;
}

/** اعمال یک سرنخ رایگان «قطب‌نمای سرنخ» مطابق نوع چالش فعال (از جمله ۳ موج خوان آخر) */
export function applyStageHint(challenge: ChallengeState): ApplyHintResult {
  if (challenge.hintUsed || challenge.resultStars !== null) {
    return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
  }

  const effectiveType =
    challenge.type === 4 && challenge.boss
      ? challenge.boss.wave === 0
        ? 3
        : challenge.boss.wave === 1
          ? 2
          : 0
      : challenge.type;

  // ۱) آزمون چهارگزینه‌ای (و موج ۳ خوان آخر): حذف یک گزینهٔ غلط از سؤال فعلی
  if (effectiveType === 0) {
    if (challenge.picked !== null) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }
    const q = challenge.questions[challenge.qIdx];
    if (!q) return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    const eliminated = challenge.eliminatedOptions ?? [];
    const wrongIdx = q.options.findIndex((_, oi) => oi !== q.answer && !eliminated.includes(oi));
    if (wrongIdx === -1) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }
    return {
      next: {
        ...challenge,
        hintUsed: true,
        eliminatedOptions: [...eliminated, wrongIdx],
      },
      applied: true,
      autoCompleted: false,
      messageFa: "قطب‌نما یک گزینهٔ غلط را حذف کرد 🧭",
    };
  }

  // ۲) شنیداری (و موج ۱ خوان آخر): خط زدن یک گزینهٔ غلط بدون ثبت خطا
  if (effectiveType === 3) {
    if (challenge.picked !== null) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }
    const q = challenge.questions[0];
    if (!q) return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    const wrongIdx = q.options.findIndex(
      (_, oi) => oi !== q.answer && !challenge.saidIds.includes(oi),
    );
    if (wrongIdx === -1) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }
    return {
      next: {
        ...challenge,
        hintUsed: true,
        saidIds: [...challenge.saidIds, wrongIdx],
      },
      applied: true,
      autoCompleted: false,
      messageFa: "قطب‌نما یک گزینهٔ غلط را خط زد 🧭",
    };
  }

  // ۳) حروف جابه‌جا: قرار دادن حرف درست در اولین خانهٔ خالی یا اشتباه
  if (effectiveType === 1) {
    if (challenge.shake || !challenge.word) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }
    const targetIdx = challenge.slots.findIndex((tid, si) => {
      if (tid === null) return true;
      const letter = challenge.tiles.find((t) => t.id === tid)?.letter;
      return letter !== challenge.word[si];
    });
    if (targetIdx === -1) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }

    const neededLetter = challenge.word[targetIdx];
    const nextSlots = challenge.slots.slice();
    // اولویت: کاشی استفاده‌نشده با حرف مورد نیاز؛ در غیر این صورت کاشی جابه‌جاشده از خانه‌های نادرست
    const candidate =
      challenge.tiles.find((t) => t.letter === neededLetter && !nextSlots.includes(t.id)) ??
      challenge.tiles.find((t) => {
        if (t.letter !== neededLetter) return false;
        const placedAt = nextSlots.indexOf(t.id);
        return placedAt !== -1 && challenge.word[placedAt] !== t.letter;
      });

    if (!candidate) {
      return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
    }

    const prevPos = nextSlots.indexOf(candidate.id);
    if (prevPos !== -1) nextSlots[prevPos] = null;
    nextSlots[targetIdx] = candidate.id;

    const assembled = nextSlots
      .map((id) => (id !== null ? challenge.tiles.find((t) => t.id === id)?.letter ?? "" : ""))
      .join("");
    const autoCompleted = nextSlots.every((s) => s !== null) && assembled === challenge.word;

    return {
      next: { ...challenge, hintUsed: true, slots: nextSlots },
      applied: true,
      autoCompleted,
      messageFa: `قطب‌نما حرف «${neededLetter}» را سر جایش گذاشت 🧭`,
    };
  }

  // ۴) جفت‌سازی: روشن‌کردن یک جفت هم‌معنیِ هنوز جفت‌نشده
  const unmatchedEn = challenge.cards.find(
    (c) => c.side === "en" && !challenge.matchedIds.includes(c.id),
  );
  if (!unmatchedEn) {
    return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
  }
  const unmatchedFa = challenge.cards.find(
    (c) => c.side === "fa" && c.word === unmatchedEn.word && !challenge.matchedIds.includes(c.id),
  );
  if (!unmatchedFa) {
    return { next: challenge, applied: false, autoCompleted: false, messageFa: "" };
  }

  return {
    next: {
      ...challenge,
      hintUsed: true,
      hintPairIds: [unmatchedEn.id, unmatchedFa.id],
    },
    applied: true,
    autoCompleted: false,
    messageFa: "قطب‌نما یک جفت هم‌معنی را روشن کرد 🧭",
  };
}
