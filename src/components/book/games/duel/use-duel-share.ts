"use client";

import { useState } from "react";
import type { DuelRoomConfig, GhostChallenge } from "@/lib/duel/room-types";
import type { CatKey, FinishedEvent } from "./engine";
import type { ArenaMode } from "./use-duel-room-actions";
import {
  buildChallengeShareUrl,
  buildDuelInviteUrl,
  postDuelJson,
  shareOrCopyLink,
} from "./duel-transport-helpers";

/**
 * مدیریت اشتراک‌گذاری لینک دعوت اتاق زنده و ساخت/ارسال چالش نوبتی (رکورد منو بزن!).
 */
export function useDuelShare(opts: {
  bookId: string;
  roomCode: string;
  meId: string;
  name: string;
  arenaMode: ArenaMode;
  roomConfig: DuelRoomConfig | null;
  loadedChallenge: GhostChallenge | null;
  lesson: number;
  cat: CatKey;
  myDeltas: number[];
  finished: FinishedEvent | null;
  onError: (msg: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [sharedInvite, setSharedInvite] = useState<"idle" | "copied" | "shared">("idle");
  const [challengeStatus, setChallengeStatus] = useState<"idle" | "creating" | "copied" | "shared">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(opts.roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      opts.onError("دسترسی به کلیپ‌بورد مسدود است؛ کد اتاق را به‌صورت دستی یادداشت کن.");
    }
  };

  const handleShareInvite = async () => {
    const out = await shareOrCopyLink({
      title: "دعوت به دوئل آنلاین",
      text: `بیا دوئل! کد اتاق: ${opts.roomCode}`,
      url: buildDuelInviteUrl(opts.bookId, opts.roomCode),
    });
    if (out === "failed") {
      opts.onError("کپی یا اشتراک‌گذاری لینک دعوت ممکن نشد؛ کد اتاق را برای دوستت بفرست.");
      return;
    }
    setSharedInvite(out);
    window.setTimeout(() => setSharedInvite("idle"), 2500);
  };

  const handleCreateChallenge = async () => {
    if (!opts.finished) return;
    setChallengeStatus("creating");
    const me = opts.finished.finalScores.find((x) => x.id === opts.meId);
    const effectiveLesson =
      opts.arenaMode === "online"
        ? (opts.roomConfig?.lesson ?? opts.lesson)
        : opts.arenaMode === "ghost-challenge"
          ? (opts.loadedChallenge?.lesson ?? opts.lesson)
          : opts.lesson;
    const effectiveCategory =
      opts.arenaMode === "online"
        ? (opts.roomConfig?.category ?? opts.cat)
        : opts.arenaMode === "ghost-challenge"
          ? (opts.loadedChallenge?.category ?? opts.cat)
          : opts.cat;

    const res = await postDuelJson<{ challenge: GhostChallenge }>("/api/duel/challenges", {
      book: opts.bookId,
      lesson: effectiveLesson,
      category: effectiveCategory,
      creatorName: opts.name.trim() || me?.name || "بازیکن",
      creatorScore: me?.score ?? 0,
      creatorCorrect: me?.correct ?? 0,
      duration: opts.finished.duration,
      questionDeltas: opts.myDeltas.length > 0 ? opts.myDeltas : undefined,
      questions: opts.finished.packSummary,
    });
    if (!res.ok) {
      setChallengeStatus("idle");
      opts.onError(res.error);
      return;
    }
    const out = await shareOrCopyLink({
      title: "چالش نوبتی — رکورد منو بزن!",
      text: `رکورد من ${me?.score ?? 0} شد؛ می‌تونی بزنی؟`,
      url: buildChallengeShareUrl(opts.bookId, res.data.challenge.id),
    });
    if (out === "failed") {
      setChallengeStatus("idle");
      opts.onError("چالش ساخته شد اما کپی لینک ناموفق بود؛ دسترسی کلیپ‌بورد مرورگر را بررسی کن.");
      return;
    }
    setChallengeStatus(out);
    window.setTimeout(() => setChallengeStatus("idle"), 3000);
  };

  return { copied, sharedInvite, challengeStatus, handleCopy, handleShareInvite, handleCreateChallenge };
}
