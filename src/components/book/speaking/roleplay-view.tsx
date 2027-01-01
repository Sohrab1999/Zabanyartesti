"use client";

import { useMemo } from "react";
import { useVoiceSpeed } from "@/lib/voice-store";
import { useBook, useBookData } from "@/lib/book-context";
import { resolveBookConversations } from "@/lib/conversation-synthesizer";
import { useSpeakingStudioPrefs } from "./speaking-prefs-store";
import { useRoleplaySession } from "./roleplay/use-roleplay-session";
import {
  RoleplayDoneView,
  RoleplayPickView,
  RoleplayRoleView,
} from "./roleplay/roleplay-pick-role";
import { RoleplayPlayView } from "./roleplay/roleplay-play-view";

export function RoleplayPractice() {
  const { bookId } = useBook();
  const data = useBookData();
  const prefs = useSpeakingStudioPrefs(bookId);
  const resolved = useMemo(
    () => resolveBookConversations(data.conversations, data.readings),
    [data.conversations, data.readings],
  );
  const conversations = resolved.conversations;
  const { speed } = useVoiceSpeed();

  const {
    phase,
    setPhase,
    conversation,
    role,
    turn,
    results,
    speakingIdx,
    recState,
    elapsed,
    maxSeconds,
    audioBlobUrl,
    isFallback,
    asrError,
    answerMode,
    setAnswerMode,
    typedInput,
    setTypedInput,
    openConversation,
    backToPick,
    startWith,
    exitSession,
    skipLine,
    replayLine,
    handleMic,
    stopAndScore,
    retryCurrentLine,
    submitTyped,
    advanceTurn,
  } = useRoleplaySession(speed);

  if (phase === "pick") {
    return (
      <RoleplayPickView
        conversations={conversations}
        completedIds={prefs.completedRoleplays}
        scenarioScores={prefs.scenarioScores}
        onSelectConversation={openConversation}
      />
    );
  }

  if (phase === "role") {
    if (!conversation) return null;
    return (
      <RoleplayRoleView
        conversation={conversation}
        onBackToPick={backToPick}
        onStartWith={startWith}
      />
    );
  }

  if (phase === "done") {
    return (
      <RoleplayDoneView
        conversation={conversation}
        role={role}
        results={results}
        onPickRoleAgain={() => setPhase("role")}
        onBackToPick={backToPick}
      />
    );
  }

  if (!conversation) return null;

  return (
    <RoleplayPlayView
      conversation={conversation}
      role={role}
      turn={turn}
      results={results}
      speakingIdx={speakingIdx}
      recState={recState}
      elapsed={elapsed}
      maxSeconds={maxSeconds}
      audioBlobUrl={audioBlobUrl}
      isFallback={isFallback}
      asrError={asrError}
      answerMode={answerMode}
      setAnswerMode={setAnswerMode}
      typedInput={typedInput}
      setTypedInput={setTypedInput}
      onExit={exitSession}
      onReplayLine={replayLine}
      onHandleMic={() => void handleMic()}
      onStopAndScore={() => void stopAndScore()}
      onRetryLine={retryCurrentLine}
      onSubmitTyped={submitTyped}
      onSkipLine={skipLine}
      onAdvanceTurn={advanceTurn}
    />
  );
}
