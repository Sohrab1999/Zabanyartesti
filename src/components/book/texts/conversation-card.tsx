"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpenText, MessagesSquare, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { useBook, useBookData } from "@/lib/book-context";
import type { Conversation } from "@/data/types";
import type { ViewId } from "../shell/nav-config";
import { markDailyTextRead } from "../home/daily-mission-logic";
import type { RolePlaySpeaker, TextsFontScale, TranslationMode } from "./texts-prefs";
import { markTextCompleted } from "./texts-studio-store";
import { extractPassageTargetVocab } from "./passage-vocab";
import { PassageGlossaryPanel } from "./passage-glossary-panel";
import { extractUniqueSpeakers, getSpeakerAlignmentIndex, isSpeakerRoleTurn } from "./role-play-logic";
import { AudioPlaybackBar } from "./audio-playback-bar";
import { ConversationLineItem } from "./conversation-line-item";
import { LessonFooterNav } from "./lesson-footer-nav";
import { useSequentialAudio } from "./use-sequential-audio";

export { LessonFooterNav };

export function ConversationCard({
  conversation, translationMode = "visible", highlightTargets = true, fontScale = "normal",
  rolePlaySpeaker = "all", onChangeRolePlaySpeaker, currentLessonLabel,
  onPrevLesson, onNextLesson, onSwitchToReading, onNavigate,
}: {
  conversation: Conversation; translationMode?: TranslationMode; highlightTargets?: boolean;
  fontScale?: TextsFontScale; rolePlaySpeaker?: RolePlaySpeaker;
  onChangeRolePlaySpeaker?: (role: RolePlaySpeaker) => void; currentLessonLabel?: string;
  onPrevLesson?: () => void; onNextLesson?: () => void; onSwitchToReading?: () => void;
  onNavigate?: (view: ViewId) => void;
}) {
  const { bookId } = useBook();
  const data = useBookData();
  const [revealedLines, setRevealedLines] = useState<Record<string, boolean>>({});
  const [roleRevealed, setRoleRevealed] = useState<Record<string, boolean>>({});
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [extraRole, setExtraRole] = useState<{ convId: string; selection: string } | null>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const showFa = translationMode !== "hidden";

  const uniqueSpeakers = useMemo(() => extractUniqueSpeakers(conversation.lines), [conversation.lines]);
  const effectiveRoleSelection =
    extraRole && extraRole.convId === conversation.id ? extraRole.selection : rolePlaySpeaker;

  const markConversationStudied = useCallback(() => {
    markDailyTextRead(bookId);
    markTextCompleted(conversation.id);
  }, [bookId, conversation.id]);

  const shouldPauseForUserTurn = useCallback(
    (idx: number) => isSpeakerRoleTurn(conversation.lines[idx]?.speaker ?? "", effectiveRoleSelection, uniqueSpeakers),
    [conversation.lines, effectiveRoleSelection, uniqueSpeakers],
  );

  const lineTexts = useMemo(() => conversation.lines.map((l) => l.en), [conversation.lines]);
  const passageVocab = useMemo(
    () => extractPassageTargetVocab(lineTexts, conversation.lesson, data.vocab.all),
    [lineTexts, conversation.lesson, data.vocab.all],
  );
  const audio = useSequentialAudio(lineTexts, `conv:${conversation.id}`, {
    shouldPauseForUserTurn,
    onStartPlayback: markConversationStudied,
  });

  useEffect(() => {
    if (audio.activeIndex !== null) {
      lineRefs.current[audio.activeIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [audio.activeIndex]);

  const roleOptions = useMemo(() => {
    const opts: { id: string; label: string; persisted?: RolePlaySpeaker }[] = [
      { id: "all", label: uniqueSpeakers.length > 2 ? "شنیدن همهٔ گویندگان" : "شنیدن هر دو نفر", persisted: "all" },
    ];
    uniqueSpeakers.forEach((speaker, idx) => {
      if (idx === 0) opts.push({ id: "first", label: `نقش من: ${speaker}`, persisted: "first" });
      else if (idx === 1) opts.push({ id: "second", label: `نقش من: ${speaker}`, persisted: "second" });
      else opts.push({ id: `speaker:${speaker}`, label: `نقش من: ${speaker}` });
    });
    return opts;
  }, [uniqueSpeakers]);

  function handleSelectRole(opt: { id: string; persisted?: RolePlaySpeaker }) {
    if (opt.persisted) { setExtraRole(null); onChangeRolePlaySpeaker?.(opt.persisted); }
    else { setExtraRole({ convId: conversation.id, selection: opt.id }); }
  }

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardContent className="space-y-4 p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-black lg:text-lg">
              <MessagesSquare size={17} className="text-primary" aria-hidden /> {conversation.titleFa}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground tabular-nums">
              <span dir="ltr" className="font-en text-left">{conversation.title}</span>
              <span aria-hidden="true">·</span>
              <span>{conversation.source} · {faNum(conversation.lines.length)} خط</span>
              {passageVocab.totalMatchedCount > 0 && (
                <button
                  type="button" onClick={() => setGlossaryOpen((v) => !v)} aria-expanded={glossaryOpen}
                  className={cn(
                    "inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    glossaryOpen ? "border-primary bg-primary/15 text-primary" : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10",
                  )}
                >
                  <BookOpenText size={12} aria-hidden />
                  {passageVocab.lessonVocabMatches.length > 0
                    ? `${faNum(passageVocab.lessonVocabMatches.length)} واژهٔ هدف این درس`
                    : `${faNum(passageVocab.totalMatchedCount)} واژهٔ کتاب`}
                </button>
              )}
            </div>
          </div>
          <AudioPlaybackBar audio={audio} totalItems={conversation.lines.length} unitLabel="خط" idleLabel="پخش پیوستهٔ دیالوگ" />
        </div>

        {glossaryOpen && (
          <PassageGlossaryPanel result={passageVocab} onClose={() => setGlossaryOpen(false)} onNavigate={onNavigate} />
        )}

        {onChangeRolePlaySpeaker && uniqueSpeakers.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border/60 py-2.5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <Users size={14} className="text-primary" aria-hidden /> استودیو تمرین نقش‌آفرینی:
            </span>
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="انتخاب نقش مکالمه">
              {roleOptions.map((opt) => (
                <button
                  key={opt.id} type="button" onClick={() => handleSelectRole(opt)} aria-pressed={effectiveRoleSelection === opt.id}
                  className={cn(
                    "min-h-10 shrink-0 rounded-lg px-2.5 py-1 text-[11.5px] font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
                    effectiveRoleSelection === opt.id ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {conversation.intro && (
          <div className="rounded-xl bg-muted/45 p-3.5 lg:grid lg:grid-cols-2 lg:gap-4">
            <p dir="ltr" className="font-en max-w-[65ch] text-[13px] leading-6 lg:text-[14px] lg:leading-7">{conversation.intro.en}</p>
            {showFa && conversation.intro.fa && <p className="mt-1 max-w-[65ch] text-[12.5px] leading-6 text-muted-foreground lg:mt-0 lg:border-s lg:ps-4 lg:text-[13.5px] lg:leading-7">{conversation.intro.fa}</p>}
          </div>
        )}

        <div className="space-y-3">
          {conversation.lines.map((line, i) => {
            const alignIdx = getSpeakerAlignmentIndex(line.speaker, uniqueSpeakers);
            const lineKey = `${conversation.id}:${i}`;
            const isMyRoleTurn = isSpeakerRoleTurn(line.speaker, effectiveRoleSelection, uniqueSpeakers);
            return (
              <div key={i} data-paragraph-key={`${conversation.id}:p${i}`} className="rounded-2xl transition-shadow">
                <ConversationLineItem
                  index={i} line={line} speakerAlignEven={alignIdx % 2 === 0}
                  translationMode={translationMode} highlightTargets={highlightTargets} fontScale={fontScale}
                  isSpeakingLine={audio.isPlaying && audio.activeIndex === i}
                  isWaitingHere={audio.isWaitingForUser && audio.activeIndex === i}
                  isMyRoleTurn={isMyRoleTurn}
                  isRoleTextVisible={!isMyRoleTurn || Boolean(roleRevealed[lineKey])}
                  isFaRevealed={translationMode === "visible" || Boolean(revealedLines[lineKey])}
                  onToggleRoleReveal={() => { markConversationStudied(); setRoleRevealed((p) => ({ ...p, [lineKey]: !p[lineKey] })); }}
                  onToggleFaReveal={() => { markConversationStudied(); setRevealedLines((p) => ({ ...p, [lineKey]: !p[lineKey] })); }}
                  onPlayFromHere={() => audio.playFrom(i)}
                  onAdvanceTurn={audio.advanceUserTurn}
                  onAssistSpeak={audio.repeatCurrent}
                  lineRef={(el) => { lineRefs.current[i] = el; }}
                />
              </div>
            );
          })}
        </div>

        <LessonFooterNav
          currentLessonLabel={currentLessonLabel} onPrevLesson={onPrevLesson} onNextLesson={onNextLesson}
          crossTabLabel="مطالعهٔ ریدینگ همین درس" crossTabKind="reading" onSwitchCrossTab={onSwitchToReading}
          onNavigate={onNavigate}
        />
      </CardContent>
    </Card>
  );
}
