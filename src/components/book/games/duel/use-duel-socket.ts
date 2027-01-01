"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { readGameWins } from "@/lib/badge-store";
import { readUserName, useUserName } from "@/lib/name-store";
import { getPlays, pickUnique } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import type { GameSessionTracker } from "../kit/telemetry";
import {
  calcDuelWinRate, NAME_KEY, PACK_SIZE, toEnDigits,
  type ArenaPhase, type DuelArenaProps, type DuelQuestion, type FinishedEvent,
  type PlayerPublic, type QuestionEvent, type RevealEvent, type ScoresMap,
} from "./engine";
import { attachDuelSocketListeners } from "./socket-listeners";

export function useDuelSocket({ onLockChange, onExit }: DuelArenaProps) {
  const data = useBookData();
  const id = useBook().bookId ?? "vision-one";
  const [phase, setPhase] = useState<ArenaPhase>("setup");
  const savedUserName = useUserName();
  const [nameDraft, setNameDraft] = useState<string | null>(() => {
    try { return localStorage.getItem(NAME_KEY); } catch { return null; }
  });
  const name = nameDraft ?? (savedUserName.trim() || readUserName() || "");
  const [joinCode, setJoinCode] = useState(""), [busy, setBusy] = useState(false), [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null), [notice, setNotice] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState(""), [meId, setMeId] = useState(""), [players, setPlayers] = useState<PlayerPublic[]>([]), [hostId, setHostId] = useState("");
  const [question, setQuestion] = useState<QuestionEvent | null>(null), [reveal, setReveal] = useState<RevealEvent | null>(null);
  const [scores, setScores] = useState<ScoresMap | null>(null), [myChoice, setMyChoice] = useState<number | null>(null), [remaining, setRemaining] = useState(0);
  const [finished, setFinished] = useState<FinishedEvent | null>(null), [myAnswers, setMyAnswers] = useState<Record<number, number | null>>({});
  const [reviewOpen, setReviewOpen] = useState(false), [srsAddedCount, setSrsAddedCount] = useState(0);
  const [copied, setCopied] = useState(false), [liveMsg, setLiveMsg] = useState("");

  const socketRef = useRef<Socket | null>(null), joinedRef = useRef<{ code: string; playerId: string } | null>(null);
  const meIdRef = useRef(""), phaseRef = useRef<ArenaPhase>("setup"), myAnswersRef = useRef<Record<number, number | null>>({});
  const deadlineRef = useRef(0), lastTickRef = useRef(-1), startedAtRef = useRef(0), attemptSavedRef = useRef(false), vsBotRef = useRef(false);
  const idRef = useRef(id), matchBookIdRef = useRef(id), sessionRef = useRef<GameSessionTracker | null>(null);
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null), copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const prev = idRef.current;
    idRef.current = id;
    if (prev === id) return;
    if (phaseRef.current === "setup" || phaseRef.current === "finished") {
      matchBookIdRef.current = id; startedAtRef.current = 0; attemptSavedRef.current = false;
      myAnswersRef.current = {}; setMyAnswers({}); setFinished(null); setReviewOpen(false);
      setNotice(null); setError(null); setScores(null); setQuestion(null); setReveal(null); setMyChoice(null);
      if (phaseRef.current === "finished") {
        joinedRef.current = null; setRoomCode(""); setMeId(""); setPlayers([]); setHostId(""); setPhase("setup");
      }
    }
  }, [id]);

  const buildPack = (): DuelQuestion[] =>
    pickUnique(data.quiz.seed, PACK_SIZE, (q) => q.text).map((q, i) => ({
      id: `q${i + 1}`, text: q.text, options: q.options, answer: q.answer,
    }));

  useEffect(() => { phaseRef.current = phase; onLockChange?.(phase === "lobby" || phase === "playing"); }, [phase, onLockChange]);

  useEffect(() => {
    const socket = io("/?XTransformPort=3003", {
      path: "/", transports: ["websocket", "polling"], reconnection: true, reconnectionDelayMax: 10000, timeout: 20000,
    });
    socketRef.current = socket;
    attachDuelSocketListeners(socket, {
      joinedRef, meIdRef, phaseRef, myAnswersRef, deadlineRef, lastTickRef,
      startedAtRef, attemptSavedRef, vsBotRef, idRef, matchBookIdRef, sessionRef,
      setConnected, setRoomCode, setMeId, setPlayers, setHostId, setPhase,
      setBusy, setError, setNotice, setLiveMsg, setQuestion, setReveal,
      setScores, setMyChoice, setRemaining, setFinished, setMyAnswers, setReviewOpen, setSrsAddedCount,
    });
    return () => {
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      sessionRef.current?.abandon("unmount"); sessionRef.current = null;
      socket.disconnect(); socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!busy && busyTimerRef.current) { clearTimeout(busyTimerRef.current); busyTimerRef.current = null; }
  }, [busy]);

  useEffect(() => {
    if (phase !== "playing" || !question || reveal) return;
    const tick = () => {
      const rem = Math.max(0, deadlineRef.current - Date.now());
      setRemaining(rem);
      const sec = Math.ceil(rem / 1000);
      if (sec > 0 && sec <= 5 && sec !== lastTickRef.current) { lastTickRef.current = sec; playSound("tick"); }
    };
    tick();
    const iv = setInterval(tick, 100);
    return () => clearInterval(iv);
  }, [phase, question, reveal]);

  const isHost = meId === hostId;
  const opponent = useMemo(() => players.find((p) => p.id !== meId) ?? null, [players, meId]);
  const persistName = (v: string) => { setNameDraft(v); try { localStorage.setItem(NAME_KEY, v); } catch { /* noop */ } };

  const prepareEmit = (vsBot: boolean) => {
    setError(null); setBusy(true); playSound("click"); buzz("light");
    if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
    busyTimerRef.current = setTimeout(() => { busyTimerRef.current = null; setBusy(false); setError("سرور پاسخ نداد — دوباره تلاش کن"); }, 10_000);
    matchBookIdRef.current = idRef.current; startedAtRef.current = 0; attemptSavedRef.current = false; vsBotRef.current = vsBot;
    myAnswersRef.current = {}; setMyAnswers({});
  };

  const handleCreate = () => {
    if (!connected || busy) return;
    if (!name.trim()) { setError("اسمت را بنویس"); return; }
    prepareEmit(false); socketRef.current?.emit("create", { name: name.trim(), pack: buildPack() });
  };

  const handlePlayBot = () => {
    if (!connected || busy) return;
    if (!name.trim()) { setError("اسمت را بنویس"); return; }
    prepareEmit(true);
    let winRate: number | null = null;
    try { winRate = calcDuelWinRate(readGameWins()["duel-online"] ?? 0, getPlays(idRef.current)["duel-online"] ?? 0); } catch { /* noop */ }
    socketRef.current?.emit("play_bot", { name: name.trim(), pack: buildPack(), ...(winRate !== null ? { winRate } : {}) });
  };

  const handleJoin = () => {
    if (!connected || busy) return;
    if (!name.trim()) { setError("اسمت را بنویس"); return; }
    const code = toEnDigits(joinCode).replace(/\D/g, "").slice(0, 4);
    if (code.length !== 4) { setError("کد اتاق ۴ رقم است"); return; }
    prepareEmit(false); socketRef.current?.emit("join", { code, name: name.trim() });
  };

  const handleStart = () => { playSound("click"); buzz("light"); socketRef.current?.emit("start"); };

  const handleAnswer = (idx: number) => {
    if (!question || reveal || myChoice !== null) return;
    setMyChoice(idx);
    const next = { ...myAnswersRef.current, [question.index]: idx };
    myAnswersRef.current = next; setMyAnswers(next);
    playSound("click"); buzz("light"); socketRef.current?.emit("answer", { index: question.index, choice: idx });
  };

  const handleRematch = () => {
    if (!connected) { setError("اتصال به سرور برقرار نیست — صبر کن"); return; }
    playSound("click"); buzz("light");
    startedAtRef.current = 0; attemptSavedRef.current = false; myAnswersRef.current = {}; setMyAnswers({});
    setFinished(null); setNotice(null); setReviewOpen(false); setPhase("playing");
    socketRef.current?.emit("rematch");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => { copyTimerRef.current = null; setCopied(false); }, 2000);
      playSound("click"); toast.success("کد اتاق کپی شد");
    } catch { toast.error("کپی نشد — کد را دستی یادداشت کن"); }
  };

  const handleExit = () => { playSound("click"); onExit?.(); };

  return {
    phase, name, persistName, joinCode, setJoinCode, busy, connected, error, notice,
    roomCode, meId, players, hostId, isHost, opponent, question, reveal, scores,
    myChoice, remaining, finished, myAnswers, reviewOpen, setReviewOpen, srsAddedCount, copied,
    liveMsg, handleCreate, handlePlayBot, handleJoin, handleStart, handleAnswer, handleRematch, handleCopy, handleExit,
  };
}
