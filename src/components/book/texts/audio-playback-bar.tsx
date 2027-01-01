"use client";

import { ArrowLeft, Pause, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import { VoiceSpeedPopover } from "../vocab/voice-speed-popover";
import type { SequentialAudioController } from "./use-sequential-audio";

interface AudioPlaybackBarProps {
  audio: SequentialAudioController;
  totalItems: number;
  unitLabel: "پاراگراف" | "خط" | "صحنه" | "جمله";
  idleLabel: string;
}

export function AudioPlaybackBar({
  audio,
  totalItems,
  unitLabel,
  idleLabel,
}: AudioPlaybackBarProps) {
  const currentNum = (audio.activeIndex ?? 0) + 1;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {audio.status === "idle" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => audio.playFrom(0)}
          className="h-9 gap-1.5 whitespace-nowrap rounded-lg text-xs font-black"
        >
          <Play size={13} /> {idleLabel}
        </Button>
      )}

      {audio.status === "playing" && (
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={audio.pause}
          className="h-9 gap-1.5 whitespace-nowrap rounded-lg text-xs font-black tabular-nums"
        >
          <Pause size={13} /> مکث ({unitLabel} {faNum(currentNum)} از {faNum(totalItems)})
        </Button>
      )}

      {audio.status === "paused" && (
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={audio.resume}
          className="h-9 gap-1.5 whitespace-nowrap rounded-lg text-xs font-black tabular-nums"
        >
          <Play size={13} /> ادامه ({unitLabel} {faNum(currentNum)} از {faNum(totalItems)})
        </Button>
      )}

      {audio.status === "waiting-for-user" && (
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={audio.advanceUserTurn}
          className="h-9 gap-1.5 whitespace-nowrap rounded-lg bg-amber-600 text-xs font-black text-white tabular-nums hover:bg-amber-700"
        >
          گفتم، خط بعدی ({faNum(currentNum)}/{faNum(totalItems)}) <ArrowLeft size={13} />
        </Button>
      )}

      {audio.isActive && (
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={audio.repeatCurrent}
            title={`تکرار همین ${unitLabel}`}
            aria-label={`تکرار همین ${unitLabel}`}
            className="h-9 gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-bold"
          >
            <RotateCcw size={13} /> تکرار
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={audio.stop}
            title="توقف پخش"
            aria-label="توقف پخش"
            className="h-9 gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-bold text-muted-foreground hover:text-destructive"
          >
            <Square size={12} /> توقف
          </Button>
        </>
      )}

      <VoiceSpeedPopover />
    </div>
  );
}
