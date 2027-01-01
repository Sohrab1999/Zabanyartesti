"use client";

import { useMemo } from "react";
import { Check, Flame, Loader2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { CatKey, DuelReviewEntry } from "./engine";
import { buildLocalChallengeFinishedEvent } from "./duel-local-helpers";
import { useDuelShare } from "./use-duel-share";

export interface DuelLocalChallengeBtnProps {
  bookId: string;
  lesson: number;
  cat: CatKey;
  name1: string;
  name2: string;
  wins1: number;
  wins2: number;
  matchSecs: number;
  reviewLog: readonly DuelReviewEntry[];
  p1Deltas: readonly number[];
}

export function DuelLocalChallengeBtn({
  bookId,
  lesson,
  cat,
  name1,
  name2,
  wins1,
  wins2,
  matchSecs,
  reviewLog,
  p1Deltas,
}: DuelLocalChallengeBtnProps) {
  const finished = useMemo(
    () => buildLocalChallengeFinishedEvent({ name1, name2, wins1, wins2, matchSecs, reviewLog, p1Deltas }),
    [name1, name2, wins1, wins2, matchSecs, reviewLog, p1Deltas],
  );
  const myDeltas = useMemo(() => [...p1Deltas], [p1Deltas]);

  const { challengeStatus, handleCreateChallenge } = useDuelShare({
    bookId: bookId || "vision-one",
    roomCode: "",
    meId: "local_me",
    name: name1,
    arenaMode: "offline-bot",
    roomConfig: null,
    loadedChallenge: null,
    lesson,
    cat,
    myDeltas,
    finished,
    onError: (msg) => toast.error(msg),
  });

  if (reviewLog.length === 0) return null;

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => void handleCreateChallenge()}
      disabled={challengeStatus === "creating"}
      className="min-h-11 w-full gap-2 border-amber-500/40 bg-card text-[12.5px] font-bold hover:border-amber-500/70 hover:bg-amber-500/5"
    >
      {challengeStatus === "creating" ? (
        <Loader2 size={15} className="animate-spin" />
      ) : challengeStatus === "copied" || challengeStatus === "shared" ? (
        <Check size={15} className="text-emerald-600" />
      ) : (
        <Flame size={15} className="text-amber-600 dark:text-amber-400" />
      )}
      <span className="truncate">
        {challengeStatus === "copied"
          ? "لینک چالش نوبتی کپی شد — برای دوستت بفرست!"
          : challengeStatus === "shared"
            ? "چالش نوبتی ارسال شد!"
            : "ارسال چالش نوبتی به دوست (رکورد منو بزن!)"}
      </span>
      {challengeStatus === "idle" && <Share2 size={14} className="mr-auto shrink-0 opacity-70" />}
    </Button>
  );
}
