import type { MutableRefObject } from "react";
import type { Socket } from "socket.io-client";
import { toast } from "sonner";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { faNum, saveAttempt } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import {
  computeOnlineResult,
  type ArenaPhase, type FinishedEvent, type PlayerPublic,
  type QuestionEvent, type RevealEvent, type ScoresMap,
} from "./engine";

export interface SocketBindingContext {
  joinedRef: MutableRefObject<{ code: string; playerId: string } | null>;
  meIdRef: MutableRefObject<string>; phaseRef: MutableRefObject<ArenaPhase>;
  myAnswersRef: MutableRefObject<Record<number, number | null>>;
  deadlineRef: MutableRefObject<number>; lastTickRef: MutableRefObject<number>;
  startedAtRef: MutableRefObject<number>; attemptSavedRef: MutableRefObject<boolean>;
  vsBotRef: MutableRefObject<boolean>; idRef: MutableRefObject<string>;
  matchBookIdRef: MutableRefObject<string>; sessionRef: MutableRefObject<GameSessionTracker | null>;
  setConnected: (c: boolean) => void; setRoomCode: (c: string) => void; setMeId: (id: string) => void;
  setPlayers: (p: PlayerPublic[]) => void; setHostId: (id: string) => void; setPhase: (p: ArenaPhase) => void;
  setBusy: (b: boolean) => void; setError: (e: string | null) => void; setNotice: (n: string | null) => void;
  setLiveMsg: (m: string) => void; setQuestion: (q: QuestionEvent | null) => void;
  setReveal: (r: RevealEvent | null) => void; setScores: (s: ScoresMap | null) => void;
  setMyChoice: (c: number | null) => void; setRemaining: (r: number) => void;
  setFinished: (f: FinishedEvent | null) => void; setMyAnswers: (a: Record<number, number | null>) => void;
  setReviewOpen: (o: boolean) => void; setSrsAddedCount: (n: number) => void;
}

export function attachDuelSocketListeners(socket: Socket, ctx: SocketBindingContext): void {
  let streak = 0;

  const resetRound = () => {
    streak = 0;
    ctx.startedAtRef.current = 0; ctx.attemptSavedRef.current = false;
    ctx.myAnswersRef.current = {}; ctx.setMyAnswers({}); ctx.setSrsAddedCount(0);
    ctx.setNotice(null); ctx.setFinished(null); ctx.setQuestion(null);
    ctx.setReveal(null); ctx.setScores(null); ctx.setMyChoice(null); ctx.setReviewOpen(false);
  };

  socket.on("connect", () => {
    ctx.setConnected(true);
    const j = ctx.joinedRef.current;
    if (j) socket.emit("rejoin", { code: j.code, playerId: j.playerId });
  });
  socket.on("disconnect", () => {
    ctx.setConnected(false);
    ctx.setBusy(false);
  });

  socket.on("created", (d: { code: string; playerId: string; total: number }) => {
    ctx.setRoomCode(d.code); ctx.setMeId(d.playerId); ctx.meIdRef.current = d.playerId;
    ctx.joinedRef.current = { code: d.code, playerId: d.playerId };
    resetRound(); ctx.setPhase("lobby"); ctx.setBusy(false); ctx.setError(null);
    ctx.setLiveMsg(`اتاق ${faNum(Number(d.code))} ساخته شد — منتظر حریف`);
  });

  socket.on("joined", (d: { code: string; players: PlayerPublic[]; hostId: string; state: "lobby" | "playing" | "ended"; you: string }) => {
    if (!ctx.matchBookIdRef.current) ctx.matchBookIdRef.current = ctx.idRef.current;
    ctx.setPlayers(d.players); ctx.setHostId(d.hostId); ctx.setMeId(d.you);
    ctx.meIdRef.current = d.you; ctx.setRoomCode(d.code);
    ctx.joinedRef.current = { code: d.code, playerId: d.you };
    ctx.setBusy(false); ctx.setError(null);
    if (d.state === "playing") ctx.setPhase("playing");
    else if (d.state === "ended") ctx.setPhase("finished");
    else { resetRound(); ctx.setPhase("lobby"); }
  });

  socket.on("question", (q: QuestionEvent) => {
    ctx.deadlineRef.current = Date.now() + Math.max(0, q.endsAt - q.serverNow);
    ctx.lastTickRef.current = -1; ctx.setQuestion(q); ctx.setReveal(null); ctx.setMyChoice(null);
    ctx.setRemaining(Math.max(0, q.endsAt - q.serverNow)); ctx.setPhase("playing");
    if (q.index === 0) {
      streak = 0; ctx.startedAtRef.current = Date.now(); ctx.attemptSavedRef.current = false;
      ctx.myAnswersRef.current = {}; ctx.setMyAnswers({}); ctx.setSrsAddedCount(0); ctx.setNotice(null);
      ctx.sessionRef.current?.abandon("restart");
      ctx.sessionRef.current = createGameSession({ game: "duel-online", level: ctx.vsBotRef.current ? "online:bot" : "online:1v1" });
      ctx.sessionRef.current.start();
    }
    ctx.setLiveMsg(`سؤال ${faNum(q.index + 1)} از ${faNum(q.total)}`);
    playSound("click");
  });

  socket.on("score", (s: { questionIndex: number; scores: ScoresMap }) => ctx.setScores(s.scores));

  socket.on("reveal", (r: RevealEvent) => {
    ctx.setReveal(r); ctx.setScores(r.scores);
    const mine = ctx.myAnswersRef.current[r.index];
    const myInfo = r.scores[ctx.meIdRef.current];
    const oppEntry = Object.entries(r.scores).find(([k]) => k !== ctx.meIdRef.current)?.[1];
    const wonRoundHit = (myInfo?.lastDelta ?? 0) > (oppEntry?.lastDelta ?? 0);

    if (mine === undefined || mine === null) {
      streak = 0; ctx.setLiveMsg("وقت این سؤال تمام شد");
      playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "medium", flashTone: "rose" });
    } else if (mine === r.answer) {
      streak += 1; ctx.setLiveMsg("درست بود!");
      playSound("correct"); buzz("success");
      globalFeedbackBus.emit({
        kind: wonRoundHit || streak >= 2 ? "on_combo" : "on_correct",
        tier: wonRoundHit || streak >= 2 ? "large" : "medium",
        scoreDelta: myInfo?.lastDelta ?? 10,
        comboCount: streak >= 2 ? streak : wonRoundHit ? 2 : 1,
        flashTone: "emerald",
      });
    } else {
      streak = 0; ctx.setLiveMsg("اشتباه بود — پاسخ درست مشخص شد");
      playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "medium", flashTone: "rose" });
    }
  });

  socket.on("finished", (f: FinishedEvent) => {
    ctx.setFinished(f); ctx.setQuestion(null); ctx.setReveal(null); ctx.setPhase("finished");
    const me = f.finalScores.find((x) => x.id === ctx.meIdRef.current);
    const opp = f.finalScores.find((x) => x.id !== ctx.meIdRef.current);
    const res = computeOnlineResult(me?.score, opp?.score);
    if (res === "win") {
      playSound("win"); buzz("record");
      globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: me?.score ?? 100, flashTone: "amber" });
    } else { playSound("finish"); buzz("light"); }
    ctx.setLiveMsg(res === "win" ? "دوئل تمام شد — تو بردی!" : res === "loss" ? "دوئل تمام شد — حریف برد" : res === "draw" ? "دوئل مساوی شد" : "دوئل تمام شد");
    if (!ctx.attemptSavedRef.current) {
      ctx.attemptSavedRef.current = true;
      ctx.sessionRef.current?.end("finish"); ctx.sessionRef.current = null;
      let srsAdded = 0;
      f.packSummary.forEach((q, qi) => {
        const mine = ctx.myAnswersRef.current[qi];
        const correctOpt = q.options[q.answer];
        if (mine !== q.answer && correctOpt) { seedReviewFromQuiz(correctOpt); srsAdded += 1; }
      });
      ctx.setSrsAddedCount(srsAdded);
      const myScore = me?.score ?? 0;
      saveAttempt(ctx.matchBookIdRef.current || ctx.idRef.current, "duel-online", {
        lesson: 0, total: f.packSummary.length, correct: me?.correct ?? 0,
        duration: f.duration || Math.max(1, Math.round((Date.now() - ctx.startedAtRef.current) / 1000)),
        detail: { score: myScore, myScore, opponentName: opp?.name ?? "", opponentScore: opp?.score ?? 0, result: res, mode: "online-1v1", vsBot: ctx.vsBotRef.current },
      });
    }
  });

  socket.on("opponent-left", (d: { name: string; message: string }) => { ctx.setNotice(d.message); ctx.setLiveMsg(d.message); buzz("light"); });
  socket.on("opponent-back", (d: { name: string; message: string }) => { ctx.setNotice(null); ctx.setLiveMsg(d.message); });
  socket.on("rematch", () => { resetRound(); ctx.setPhase("playing"); });
  socket.on("room-closed", (d: { message: string }) => {
    ctx.sessionRef.current?.abandon("exit"); ctx.sessionRef.current = null;
    ctx.joinedRef.current = null; ctx.matchBookIdRef.current = ctx.idRef.current; resetRound();
    ctx.setPlayers([]); ctx.setRoomCode(""); ctx.setMeId(""); ctx.setPhase("setup");
    ctx.setError(d.message); toast.error(d.message);
  });
  socket.on("error", (d: { message: string; fatal?: boolean }) => {
    const msg = d?.message ?? "خطای نامشخص";
    ctx.setBusy(false);
    if (d?.fatal === false) { ctx.setNotice(msg); ctx.setLiveMsg(msg); return; }
    if (ctx.phaseRef.current === "setup") ctx.setError(msg);
    else {
      ctx.sessionRef.current?.abandon("exit"); ctx.sessionRef.current = null;
      ctx.joinedRef.current = null; ctx.matchBookIdRef.current = ctx.idRef.current; resetRound();
      ctx.setPlayers([]); ctx.setRoomCode(""); ctx.setMeId(""); ctx.setPhase("setup");
      ctx.setError(msg); toast.error(msg);
    }
  });
}
