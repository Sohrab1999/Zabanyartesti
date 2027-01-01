"use client";

/**
 * use-adventure-actions — هندلرهای پاسخ‌دهی ۴ مینی‌چالش در نقشه ماجراجویی (قدم ۲-۳؛ زیر ۱۷۵ خط).
 */

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { recordSRS } from "@/lib/srs-store";
import { speak } from "@/lib/speak";
import type { VoiceSpeed } from "@/lib/voice-store";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { advanceBossWave, advanceScrambleWord } from "./boss-builder";
import { resolveErrorWithShield } from "./engine";
import { applyStageHint } from "./hint-logic";
import type { RelicModifiers } from "./relics";
import type { ChallengeState, MatchCard } from "./types";

export interface UseAdventureActionsParams {
  challenge: ChallengeState | null;
  setChallenge: Dispatch<SetStateAction<ChallengeState | null>>;
  paused: boolean;
  speed: VoiceSpeed;
  modifiers: RelicModifiers;
  later: (fn: () => void, ms: number) => void;
  completeStage: (finalErrors: number) => void;
  setLiveMsg: (msg: string) => void;
}

function appendMissed(missed: ChallengeState["missed"], front: string, back: string) {
  return missed.some((m) => m.front === front) ? missed : [...missed, { front, back }];
}

function hasMoreScrambleWords(c: ChallengeState): boolean {
  return (c.spellQueue?.length ?? 0) > (c.spellIdx ?? 0) + 1;
}

export function useAdventureActions({
  challenge, setChallenge, paused, speed, modifiers, later, completeStage, setLiveMsg,
}: UseAdventureActionsParams) {
  const finishOrAdvanceScramble = useCallback((c: ChallengeState) => {
    if (hasMoreScrambleWords(c)) {
      later(() => {
        setLiveMsg("واژهٔ اول درست بود — واژهٔ بعدی!");
        setChallenge((cur) => (cur ? advanceScrambleWord(cur) : cur));
      }, 850);
    } else {
      later(() => completeStage(c.errors), 850);
    }
  }, [later, setLiveMsg, setChallenge, completeStage]);

  const useStageHint = useCallback(() => {
    if (!challenge || paused || !modifiers.freeStageHint) return;
    const res = applyStageHint(challenge);
    if (!res.applied) return;
    playSound("click"); buzz("light"); setLiveMsg(res.messageFa); setChallenge(res.next);
    if (res.autoCompleted) {
      recordSRS(challenge.word, true); speak(challenge.word, { speed });
      finishOrAdvanceScramble(res.next);
    }
  }, [challenge, paused, modifiers.freeStageHint, setLiveMsg, setChallenge, speed, finishOrAdvanceScramble]);

  const answerQuiz = useCallback((choice: number) => {
    const isQuizActive = challenge && (challenge.type === 0 || (challenge.type === 4 && challenge.boss?.wave === 2));
    if (!isQuizActive || challenge.picked !== null || paused) return;
    if ((challenge.eliminatedOptions ?? []).includes(choice)) return;
    const q = challenge.questions[challenge.qIdx];
    if (!q) return;
    const ok = choice === q.answer;
    let nextErrors = challenge.errors;
    let nextShield = Boolean(challenge.shieldUsed);
    if (ok) {
      recordSRS(q.word, true); speak(q.word, { speed }); playSound("correct"); buzz("success");
      globalFeedbackBus.emit({ kind: "on_correct", tier: "small", flashTone: "emerald" });
      setLiveMsg(`«${q.word}» — درست بود! 🎉`);
    } else {
      recordSRS(q.word, false); playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
      const res = resolveErrorWithShield(challenge.errors, nextShield, modifiers);
      nextErrors = res.nextErrors; nextShield = res.nextShieldUsed;
      setLiveMsg(res.shieldTriggered ? `سپر طلسم خطا را دفع کرد! 🛡️ پاسخ: ${q.meaning}` : `غلط بود — پاسخ درست: ${q.meaning}`);
    }
    const isLast = challenge.qIdx >= challenge.questions.length - 1;
    setChallenge((c) => c ? { ...c, picked: choice, errors: nextErrors, shieldUsed: nextShield, missed: ok ? c.missed : appendMissed(c.missed, q.word, q.meaning) } : c);
    later(() => { if (isLast) completeStage(nextErrors); else setChallenge((c) => (c ? { ...c, qIdx: c.qIdx + 1, picked: null, eliminatedOptions: [] } : c)); }, ok ? 900 : 1500);
  }, [challenge, paused, speed, modifiers, later, completeStage, setChallenge, setLiveMsg]);

  const answerListen = useCallback((choice: number) => {
    const isListenActive = challenge && (challenge.type === 3 || (challenge.type === 4 && challenge.boss?.wave === 0));
    if (!isListenActive || challenge.picked !== null || paused) return;
    const q = challenge.questions[0];
    if (!q || challenge.saidIds.includes(choice)) return;
    if (choice === q.answer) {
      recordSRS(challenge.word, true); speak(challenge.word, { speed }); playSound("correct"); buzz("success");
      globalFeedbackBus.emit({ kind: "on_correct", tier: "small", flashTone: "emerald" });
      const isBoss = challenge.type === 4;
      setLiveMsg(isBoss ? "موج ۱ شکست خورد! موج ۲: جفت‌سازی ⚔️" : `«${challenge.word}» — درست بود! 🎉`);
      setChallenge((c) => (c ? { ...c, picked: choice } : c));
      later(() => { if (isBoss) setChallenge((c) => (c ? advanceBossWave(c) : c)); else completeStage(challenge.errors); }, 900);
    } else {
      recordSRS(challenge.word, false); playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
      const res = resolveErrorWithShield(challenge.errors, Boolean(challenge.shieldUsed), modifiers);
      setLiveMsg(res.shieldTriggered ? "سپر طلسم خطا را دفع کرد! 🛡️ دوباره انتخاب کن" : "گزینه غلط — دوباره گوش کن و انتخاب کن");
      setChallenge((c) => c ? { ...c, saidIds: [...c.saidIds, choice], errors: res.nextErrors, shieldUsed: res.nextShieldUsed, missed: appendMissed(c.missed, c.word, c.meaning) } : c);
    }
  }, [challenge, paused, speed, modifiers, later, completeStage, setChallenge, setLiveMsg]);

  const placeTile = useCallback((tileId: number) => {
    if (!challenge || challenge.type !== 1 || challenge.shake || challenge.resultStars !== null || paused) return;
    const empty = challenge.slots.indexOf(null);
    if (empty === -1 || !challenge.tiles.some((t) => t.id === tileId)) return;
    playSound("click"); buzz("light");
    const nextSlots = challenge.slots.slice();
    nextSlots[empty] = tileId;
    if (nextSlots.every((s) => s !== null)) {
      const attempt = nextSlots.map((s) => challenge.tiles.find((t) => t.id === s)?.letter ?? "").join("");
      if (attempt === challenge.word) {
        recordSRS(challenge.word, true); speak(challenge.word, { speed });
        globalFeedbackBus.emit({ kind: "on_correct", tier: "small", flashTone: "emerald" });
        setChallenge((c) => (c ? { ...c, slots: nextSlots } : c));
        finishOrAdvanceScramble(challenge);
      } else {
        recordSRS(challenge.word, false); playSound("wrong"); buzz("error");
        globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
        const res = resolveErrorWithShield(challenge.errors, Boolean(challenge.shieldUsed), modifiers);
        setLiveMsg(res.shieldTriggered ? "سپر طلسم خطا را دفع کرد! 🛡️ دوباره بچین" : "ترتیب غلط بود — خانه‌ها خالی شدند، دوباره تلاش کن");
        setChallenge((c) => c ? { ...c, slots: nextSlots, shake: true, errors: res.nextErrors, shieldUsed: res.nextShieldUsed, missed: appendMissed(c.missed, c.word, c.meaning) } : c);
        later(() => setChallenge((c) => (c ? { ...c, slots: Array<number | null>(c.word.length).fill(null), shake: false } : c)), 750);
      }
    } else {
      setChallenge((c) => (c ? { ...c, slots: nextSlots } : c));
    }
  }, [challenge, paused, speed, modifiers, later, finishOrAdvanceScramble, setChallenge, setLiveMsg]);

  const pullTile = useCallback((slotIdx: number) => {
    if (!challenge || challenge.type !== 1 || challenge.shake || paused) return;
    playSound("click"); buzz("light");
    setChallenge((c) => (c && c.slots[slotIdx] !== null ? { ...c, slots: c.slots.map((s, i) => (i === slotIdx ? null : s)) } : c));
  }, [challenge, paused, setChallenge]);

  const tapCard = useCallback((card: MatchCard) => {
    const isMatchActive = challenge && (challenge.type === 2 || (challenge.type === 4 && challenge.boss?.wave === 1));
    if (!isMatchActive || challenge.resultStars !== null || paused) return;
    if (challenge.matchedIds.includes(card.id) || challenge.wrongIds.length > 0) return;
    if (challenge.sel === null) { playSound("click"); buzz("light"); setChallenge((c) => (c ? { ...c, sel: card.id } : c)); return; }
    if (challenge.sel === card.id) { setChallenge((c) => (c ? { ...c, sel: null } : c)); return; }
    const first = challenge.cards.find((c) => c.id === challenge.sel);
    if (!first) { setChallenge((c) => (c ? { ...c, sel: card.id } : c)); return; }
    if (first.side !== card.side && first.word === card.word) {
      recordSRS(first.word, true); speak(first.word, { speed }); playSound("correct"); buzz("success");
      globalFeedbackBus.emit({ kind: "on_correct", tier: "small", flashTone: "emerald" });
      const nextMatched = [...challenge.matchedIds, first.id, card.id];
      const nextHintPairs = (challenge.hintPairIds ?? []).filter((id) => id !== first.id && id !== card.id);
      const waveCleared = nextMatched.length >= challenge.cards.length;
      const isBoss = challenge.type === 4;
      setLiveMsg(waveCleared && isBoss ? "موج ۲ شکست خورد! موج نهایی: آزمون سریع 🔥" : `«${first.word}» جفت شد — درست بود! 🎉`);
      setChallenge((c) => (c ? { ...c, matchedIds: nextMatched, hintPairIds: nextHintPairs, sel: null } : c));
      if (waveCleared) later(() => { if (isBoss) setChallenge((c) => (c ? advanceBossWave(c) : c)); else completeStage(challenge.errors); }, 750);
    } else {
      const wrongWord = first.side === "en" ? first.word : card.word;
      const wrongBack = first.side === "en" ? first.meaning : card.meaning;
      recordSRS(wrongWord, false); playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
      const res = resolveErrorWithShield(challenge.errors, Boolean(challenge.shieldUsed), modifiers);
      setLiveMsg(res.shieldTriggered ? "سپر طلسم خطا را دفع کرد! 🛡️" : "جفت غلط — کارت‌ها برمی‌گردند");
      setChallenge((c) => c ? { ...c, wrongIds: [first.id, card.id], sel: null, errors: res.nextErrors, shieldUsed: res.nextShieldUsed, missed: appendMissed(c.missed, wrongWord, wrongBack) } : c);
      later(() => setChallenge((c) => (c ? { ...c, wrongIds: [] } : c)), 800);
    }
  }, [challenge, paused, speed, modifiers, later, completeStage, setChallenge, setLiveMsg]);

  return { answerQuiz, answerListen, placeTile, pullTile, tapCard, useStageHint };
}
