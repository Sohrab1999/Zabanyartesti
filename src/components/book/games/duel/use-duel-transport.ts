"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { useUserName } from "@/lib/name-store";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import type { DuelRoomConfig, DuelRoomSnapshot, GhostChallenge } from "@/lib/duel/room-types";
import { createGameSession } from "../kit/telemetry";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import type { DuelBotPersona } from "./duel-bot-ai";
import {
  ALL_LESSON, filterDuelPool, resolveDuelLesson, toEnDigits, updateDuelStreaks,
  type ArenaPhase, type CatKey, type DuelArenaProps, type FinishedEvent,
  type PlayerPublic, type QuestionEvent, type RevealEvent, type ScoresMap,
} from "./engine";
import { readSyncedDuelName, writeSyncedDuelName } from "./duel-local-helpers";
import { getDuelJson, recordArenaFinishEffects, type DuelConnectionState } from "./duel-transport-helpers";
import { useOfflineBotArena } from "./use-offline-bot-arena";
import { useDuelSse } from "./use-duel-sse";
import { useDuelShare } from "./use-duel-share";
import { useDuelRoomActions, type ArenaMode } from "./use-duel-room-actions";

export function useDuelTransport({
  onLockChange, onModeChange, onRequestClose, onExit, initialJoinCode, initialChallengeId, onOpenLocal2P,
}: DuelArenaProps) {
  const { bookId } = useBook();
  const activeBook = bookId ?? "vision-one";
  const data = useBookData();
  const savedUserName = useUserName();
  const [nameDraft, setNameDraft] = useState<string | null>(() => readSyncedDuelName());
  const name = nameDraft ?? savedUserName.trim();
  const cleanInitJoin = toEnDigits(initialJoinCode ?? "").replace(/\D/g, "").slice(0, 4);
  const [joinCode, setJoinCode] = useState(cleanInitJoin), [connectionState, setConnectionState] = useState<DuelConnectionState>("idle");
  const [phase, setPhase] = useState<ArenaPhase>("setup"), [arenaMode, setArenaMode] = useState<ArenaMode>("online");
  const [botPersona, setBotPersona] = useState<DuelBotPersona>("adaptive");
  const [roomCode, setRoomCode] = useState(""), [meId, setMeId] = useState(""), [hostId, setHostId] = useState("");
  const [players, setPlayers] = useState<PlayerPublic[]>([]), [roomConfig, setRoomConfig] = useState<DuelRoomConfig | null>(null);
  const [question, setQuestion] = useState<QuestionEvent | null>(null), [remaining, setRemaining] = useState(0);
  const [myChoice, setMyChoice] = useState<number | null>(null), [reveal, setReveal] = useState<RevealEvent | null>(null);
  const [scores, setScores] = useState<ScoresMap | null>(null), [finished, setFinished] = useState<FinishedEvent | null>(null);
  const [error, setError] = useState<string | null>(null), [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false), [loadedChallenge, setLoadedChallenge] = useState<GhostChallenge | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false), [liveMsg, setLiveMsg] = useState("");
  const [myAnswers, setMyAnswers] = useState<(number | null)[]>([]), [myDeltas, setMyDeltas] = useState<number[]>([]);
  const [streaks, setStreaks] = useState({ me: 0, opp: 0 }), [srsAddedCount, setSrsAddedCount] = useState(0);

  const lessons = useMemo(() => [...new Set(data.quiz.seed.map((i) => i.lesson))].sort((a, b) => a - b), [data.quiz.seed]);
  const [rawLesson, setLesson] = useState<number>(ALL_LESSON), [cat, setCat] = useState<CatKey>("all"), [rounds, setRounds] = useState<number>(7);
  const lesson = resolveDuelLesson(rawLesson, lessons);
  const countFor = useCallback((l: number) => filterDuelPool(data.quiz.seed, l, cat).length, [data.quiz.seed, cat]);
  const endsAtRef = useRef(0), offsetRef = useRef(0), myAnswersRef = useRef<(number | null)[]>([]), myDeltasRef = useRef<number[]>([]);
  const recordedFinishRef = useRef(false), sessionRef = useRef<ReturnType<typeof createGameSession> | null>(null);
  const bookIdRef = useRef(activeBook), meIdRef = useRef(""), roomCodeRef = useRef(""), matchLessonRef = useRef(lesson);
  useEffect(() => { bookIdRef.current = activeBook; }, [activeBook]);

  const emitRevealFeedback = useCallback((r: RevealEvent) => {
    const mine = r.scores[meIdRef.current];
    const opp = Object.entries(r.scores).find(([id]) => id !== meIdRef.current)?.[1];
    myDeltasRef.current[r.index] = mine?.lastDelta ?? 0;
    setStreaks((prev) => updateDuelStreaks(prev, Boolean(mine?.lastCorrect), Boolean(opp?.lastCorrect)));
    if (!mine) return;
    playSound(mine.lastCorrect ? "correct" : "wrong");
    buzz(mine.lastCorrect ? "success" : "error");
    globalFeedbackBus.emit(mine.lastCorrect ? { kind: "on_correct", tier: "small", scoreDelta: mine.lastDelta, flashTone: "emerald" } : { kind: "on_error", tier: "small", flashTone: "rose" });
  }, []);

  const finalizeMatch = useCallback((f: FinishedEvent, answers: (number | null)[], mode: ArenaMode, curMeId: string) => {
    setFinished(f); setPhase("finished"); setNotice(null); setMyAnswers([...answers]); setMyDeltas([...myDeltasRef.current]); setReviewOpen(false);
    if (recordedFinishRef.current) return;
    recordedFinishRef.current = true;
    sessionRef.current?.end("finish"); sessionRef.current = null;
    setSrsAddedCount(recordArenaFinishEffects({ bookId: bookIdRef.current, meId: curMeId, finished: f, myAnswers: answers, mode, lesson: matchLessonRef.current }));
  }, []);

  const offline = useOfflineBotArena(data.quiz.seed, {
    onStart: ({ meId: mid, mode, players: pls, scores: sc, notice: note }) => {
      meIdRef.current = mid; recordedFinishRef.current = false; myAnswersRef.current = []; myDeltasRef.current = [];
      matchLessonRef.current = mode === "ghost-challenge" ? (loadedChallenge?.lesson ?? lesson) : lesson;
      setMeId(mid); setHostId(mid); setPlayers(pls); setScores(sc); setNotice(note); setStreaks({ me: 0, opp: 0 });
      setFinished(null); setReveal(null); setMyChoice(null); setSrsAddedCount(0); setMyDeltas([]); setPhase("playing");
      sessionRef.current = createGameSession({ game: "duel-online", level: mode }); sessionRef.current.start();
    },
    onQuestion: (q) => { offsetRef.current = 0; endsAtRef.current = q.endsAt; setQuestion(q); setMyChoice(null); setReveal(null); setRemaining(Math.max(0, q.endsAt - Date.now())); },
    onReveal: (r) => { setReveal(r); setScores(r.scores); emitRevealFeedback(r); },
    onFinish: (f, answers) => finalizeMatch(f, answers, arenaMode === "ghost-challenge" ? "ghost-challenge" : "offline-bot", "local_me"),
  });

  const applySnapshot = useCallback((snap: DuelRoomSnapshot) => {
    roomCodeRef.current = snap.code; matchLessonRef.current = snap.config.lesson;
    setRoomCode(snap.code); setHostId(snap.hostId); setRoomConfig(snap.config);
    setPlayers(snap.players); setScores(snap.scores); setNotice(snap.notice);
    if (snap.phase === "lobby") { setPhase("lobby"); setQuestion(null); setReveal(null); setFinished(null); }
    else if (snap.phase === "playing") {
      setPhase("playing");
      if (snap.question) {
        offsetRef.current = snap.question.serverNow - Date.now(); endsAtRef.current = snap.question.endsAt;
        setQuestion((prev) => { if (prev?.index !== snap.question?.index) { setMyChoice(null); setReveal(snap.reveal); } return snap.question; });
      }
      if (snap.reveal) setReveal(snap.reveal);
    } else if (snap.phase === "finished" && snap.finished) finalizeMatch(snap.finished, myAnswersRef.current, "online", meIdRef.current);
  }, [finalizeMatch]);

  const sse = useDuelSse({
    onConnectionState: (st) => { setConnectionState(st); if (st === "connected") setError(null); },
    onSnapshot: applySnapshot,
    onQuestion: (q) => {
      if (q.index === 0) {
        recordedFinishRef.current = false; myAnswersRef.current = []; myDeltasRef.current = [];
        setFinished(null); setSrsAddedCount(0); setMyDeltas([]); setStreaks({ me: 0, opp: 0 });
        sessionRef.current = createGameSession({ game: "duel-online", level: "live-room" }); sessionRef.current.start();
      }
      offsetRef.current = q.serverNow - Date.now(); endsAtRef.current = q.endsAt;
      setQuestion(q); setMyChoice(null); setReveal(null); setPhase("playing");
      if (q.notice) setNotice(q.notice);
      setRemaining(Math.max(0, q.endsAt - q.serverNow));
    },
    onReveal: (r) => { setReveal(r); setScores(r.scores); emitRevealFeedback(r); },
    onFinished: (f) => finalizeMatch(f, myAnswersRef.current, "online", meIdRef.current),
  });

  const share = useDuelShare({ bookId: activeBook, roomCode, meId, name, arenaMode, roomConfig, loadedChallenge, lesson, cat, myDeltas, finished, onError: setError });

  useEffect(() => {
    if (!initialChallengeId) return;
    let active = true;
    getDuelJson<{ challenge: GhostChallenge }>(`/api/duel/challenges?id=${encodeURIComponent(initialChallengeId)}`).then((res) => {
      if (active) { if (res.ok) setLoadedChallenge(res.data.challenge); else setError(res.error); }
    });
    return () => { active = false; };
  }, [initialChallengeId]);

  useEffect(() => {
    if (phase !== "playing" || !question || reveal) return;
    const id = window.setInterval(() => setRemaining(Math.max(0, endsAtRef.current - (Date.now() + offsetRef.current))), 200);
    return () => window.clearInterval(id);
  }, [phase, question, reveal]);

  useEffect(() => { onLockChange?.(phase === "lobby" || phase === "playing"); }, [phase, onLockChange]);
  useEffect(() => { onModeChange?.(arenaMode); }, [arenaMode, onModeChange]);
  const persistName = (v: string) => { setNameDraft(v); writeSyncedDuelName(v); };

  const actions = useDuelRoomActions({
    bookIdRef, meIdRef, roomCodeRef, myAnswersRef, name, joinCode, busy, lesson, cat, rounds, botPersona,
    arenaMode, roomCode, meId, myChoice, reveal, question, loadedChallenge,
    setBusy, setError, setArenaMode, setConnectionState, setMeId, setLiveMsg, setMyChoice,
    applySnapshot, sse, offline, onLockChange, onExit,
  });

  return {
    name, persistName, joinCode, setJoinCode, initialJoinCode: cleanInitJoin, botPersona, setBotPersona,
    connectionState, connected: arenaMode !== "online" || connectionState === "connected",
    phase, arenaMode, roomCode, roomConfig, meId, hostId, players, opponent: players.find((p) => p.id !== meId) ?? null,
    isHost: arenaMode !== "online" || (Boolean(meId) && meId === hostId), question, remaining, myChoice, reveal, scores, finished,
    streakMe: streaks.me, streakOpp: streaks.opp, error, notice, busy, loadedChallenge, reviewOpen, setReviewOpen, liveMsg, myAnswers, srsAddedCount,
    lesson, setLesson, lessons, countFor, cat, setCat, rounds, setRounds, onOpenLocal2P, onRequestClose, ...share, ...actions,
  };
}
