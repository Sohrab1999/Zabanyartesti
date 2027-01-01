"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getDuelExitDialogCopy } from "../duel/duel-formatters";
import type { ArenaMode } from "../duel/use-duel-room-actions";
import { DuelArena } from "./use-games-prefetch";

export interface OnlineDuelDialogsProps {
  open: boolean;
  confirmOpen: boolean;
  lockMode?: ArenaMode;
  initialJoinCode?: string;
  initialChallengeId?: string;
  onOpenLocal2P?: () => void;
  onDialogOpenChange: (open: boolean) => void;
  onConfirmOpenChange: (open: boolean) => void;
  onLockChange: (locked: boolean) => void;
  onModeChange?: (mode: ArenaMode) => void;
  onExit: () => void;
}

export function OnlineDuelDialogs({
  open,
  confirmOpen,
  lockMode = "online",
  initialJoinCode,
  initialChallengeId,
  onOpenLocal2P,
  onDialogOpenChange,
  onConfirmOpenChange,
  onLockChange,
  onModeChange,
  onExit,
}: OnlineDuelDialogsProps) {
  const exitCopy = getDuelExitDialogCopy(lockMode);

  return (
    <>
      <Dialog open={open} onOpenChange={onDialogOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[92dvh] max-w-[calc(100%-1rem)] gap-2 overflow-y-auto overflow-x-hidden p-3.5 sm:max-w-lg sm:p-5"
        >
          <DialogTitle className="sr-only">آرنای دوئل</DialogTitle>
          <DialogDescription className="sr-only">رقابت زنده، ربات آفلاین و چالش نوبتی</DialogDescription>
          {open && (
            <DuelArena
              initialJoinCode={initialJoinCode}
              initialChallengeId={initialChallengeId}
              onOpenLocal2P={onOpenLocal2P}
              onLockChange={onLockChange}
              onModeChange={onModeChange}
              onRequestClose={() => onDialogOpenChange(false)}
              onExit={onExit}
            />
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmOpen} onOpenChange={onConfirmOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{exitCopy.title}</AlertDialogTitle>
            <AlertDialogDescription>{exitCopy.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10">ماندن</AlertDialogCancel>
            <AlertDialogAction className="h-10 bg-rose-600 text-white hover:bg-rose-700" onClick={onExit}>
              خروج از دوئل
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
