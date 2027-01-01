"use client";

import type { MutableRefObject } from "react";
import type { DuelRoomSnapshot, GhostChallenge } from "@/lib/duel/room-types";
import type { CatKey, QuestionEvent, RevealEvent } from "./engine";
import type { DuelBotPersona } from "./duel-bot-ai";
import { toEnDigits } from "./duel-formatters";
import { postDuelJson, type DuelConnectionState } from "./duel-transport-helpers";
import type { useDuelSse } from "./use-duel-sse";
import type { useOfflineBotArena } from "./use-offline-bot-arena";

export type ArenaMode = "online" | "offline-bot" | "ghost-challenge";

export interface DuelRoomActionsParams {
  bookIdRef: MutableRefObject<string>;
  meIdRef: MutableRefObject<string>;
  roomCodeRef: MutableRefObject<string>;
  myAnswersRef: MutableRefObject<(number | null)[]>;
  name: string; joinCode: string; busy: boolean;
  lesson: number; cat: CatKey; rounds: number; botPersona: DuelBotPersona;
  arenaMode: ArenaMode; roomCode: string; meId: string;
  myChoice: number | null; reveal: RevealEvent | null;
  question: QuestionEvent | null; loadedChallenge: GhostChallenge | null;
  setBusy: (v: boolean) => void; setError: (v: string | null) => void;
  setArenaMode: (v: ArenaMode) => void; setConnectionState: (v: DuelConnectionState) => void;
  setMeId: (v: string) => void; setLiveMsg: (v: string) => void;
  setMyChoice: (v: number | null) => void; applySnapshot: (snap: DuelRoomSnapshot) => void;
  sse: ReturnType<typeof useDuelSse>; offline: ReturnType<typeof useOfflineBotArena>;
  onLockChange?: (locked: boolean) => void; onExit?: () => void;
}

/** اکشن‌های شبکه و کنترل چرخهٔ مسابقهٔ آرنای دوئل (تفکیک‌شده از useDuelTransport). */
export function useDuelRoomActions(p: DuelRoomActionsParams) {
  const handleCreate = async () => {
    if (!p.name.trim() || p.busy) return;
    p.setBusy(true); p.setError(null); p.setArenaMode("online"); p.setConnectionState("connecting");
    const res = await postDuelJson<{ code: string; playerId: string; snapshot: DuelRoomSnapshot }>("/api/duel/rooms", {
      name: p.name.trim(), book: p.bookIdRef.current, lesson: p.lesson, category: p.cat, rounds: p.rounds,
    });
    p.setBusy(false);
    if (!res.ok) { p.setError(res.error); p.setConnectionState(res.networkError ? "offline-fallback" : "idle"); return; }
    p.meIdRef.current = res.data.playerId; p.setMeId(res.data.playerId); p.applySnapshot(res.data.snapshot);
    p.sse.connect(res.data.code, res.data.playerId); p.setLiveMsg(`اتاق با کد ${res.data.code} ساخته شد`);
  };

  const handleJoin = async () => {
    const code = toEnDigits(p.joinCode).replace(/\D/g, "").slice(0, 4);
    if (!p.name.trim() || code.length < 4 || p.busy) return;
    p.setBusy(true); p.setError(null); p.setArenaMode("online"); p.setConnectionState("connecting");
    const res = await postDuelJson<{ playerId: string; snapshot: DuelRoomSnapshot }>(
      `/api/duel/rooms/${code}/action`,
      { action: "join", name: p.name.trim() },
    );
    p.setBusy(false);
    if (!res.ok) { p.setError(res.error); p.setConnectionState(res.networkError ? "offline-fallback" : "idle"); return; }
    p.meIdRef.current = res.data.playerId; p.setMeId(res.data.playerId);
    p.applySnapshot(res.data.snapshot); p.sse.connect(code, res.data.playerId);
  };

  const handlePlayBot = () => {
    if (!p.name.trim()) { p.setError("اول اسمت را بنویس"); return; }
    p.sse.close(); p.setError(null); p.setArenaMode("offline-bot"); p.setConnectionState("idle");
    if (!p.offline.startBotMatch({ name: p.name.trim(), lesson: p.lesson, cat: p.cat, rounds: p.rounds, persona: p.botPersona })) {
      p.setError("سؤال کافی در این محدوده پیدا نشد");
    }
  };

  const handleStartGhostChallenge = () => {
    if (!p.loadedChallenge) return;
    p.sse.close(); p.setError(null); p.setArenaMode("ghost-challenge"); p.setConnectionState("idle");
    p.offline.startGhostChallenge(p.name.trim() || "تو", p.loadedChallenge);
  };

  const handleStart = async () => {
    if (!p.roomCode || !p.meId) return;
    p.setBusy(true);
    const res = await postDuelJson(`/api/duel/rooms/${p.roomCode}/action`, { action: "start", playerId: p.meId });
    p.setBusy(false);
    if (!res.ok) p.setError(res.error);
  };

  const handleAnswer = async (choice: number) => {
    if (p.myChoice !== null || p.reveal || !p.question) return;
    p.setMyChoice(choice);
    p.myAnswersRef.current[p.question.index] = choice;
    if (p.arenaMode !== "online") { p.offline.submitAnswer(choice); return; }
    await postDuelJson(`/api/duel/rooms/${p.roomCode}/action`, { action: "answer", playerId: p.meId, choice });
  };

  const handleRematch = async () => {
    if (p.arenaMode === "offline-bot") {
      p.offline.startBotMatch({ name: p.name.trim() || "تو", lesson: p.lesson, cat: p.cat, rounds: p.rounds, persona: p.botPersona, isRematch: true });
      return;
    }
    if (p.arenaMode === "ghost-challenge" && p.loadedChallenge) {
      p.offline.startGhostChallenge(p.name.trim() || "تو", p.loadedChallenge);
      return;
    }
    p.setBusy(true);
    const res = await postDuelJson(`/api/duel/rooms/${p.roomCode}/action`, { action: "rematch", playerId: p.meId });
    p.setBusy(false);
    if (!res.ok) p.setError(res.error);
  };

  const handleExit = () => {
    if (p.arenaMode === "online" && p.roomCode && p.meId) {
      postDuelJson(`/api/duel/rooms/${p.roomCode}/action`, { action: "leave", playerId: p.meId }).catch(() => {});
    }
    p.sse.close(); p.offline.stop(); p.onLockChange?.(false); p.onExit?.();
  };
  const handleRetryConnection = () => {
    p.setError(null); p.setConnectionState("idle");
    if (p.roomCodeRef.current && p.meIdRef.current && p.arenaMode === "online") p.sse.connect(p.roomCodeRef.current, p.meIdRef.current);
  };
  return {
    handleCreate, handleJoin, handlePlayBot, handleStartGhostChallenge,
    handleStart, handleAnswer, handleRematch, handleExit, handleRetryConnection,
  };
}
