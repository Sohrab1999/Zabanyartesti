"use client";

import { Bot, Swords, Timer, Zap } from "lucide-react";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { GameShell } from "./kit/game-shell";
import { GameExitGuard } from "./kit/exit-guard";
import { ResultScreen } from "./kit/result-screen";
import { TutorialOverlay, type TutorialStep } from "./kit/tutorial-overlay";
import { calcDuelStars, GAME_KEY } from "./duel/engine";
import { DuelSetupView } from "./duel/duel-setup-view";
import { DuelPlayBoard } from "./duel/duel-play-board";
import { DuelReviewList } from "./duel/duel-review-list";
import { DuelLocalChallengeBtn } from "./duel/duel-local-challenge-btn";
import { useLocalDuel } from "./duel/use-local-duel";

const DUEL_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Bot size={26} aria-hidden />,
    title: "ربات هوشمند یا دونفره",
    text: "می‌توانی تک‌نفره با ۳ شخصیت ربات مسابقه بدهی یا با هم‌کلاسی‌ات روی یک دستگاه رقابت کنی.",
  },
  {
    icon: <Zap size={26} aria-hidden />,
    title: "دقت + سرعت = پیروزی در دور",
    text: "برای هر سؤال ۱۰ ثانیه فرصت داری. اگر هر دو بازیکن پاسخ درست بزنند، کسی که سریع‌تر جواب داده برندهٔ دور می‌شود.",
  },
  {
    icon: <Swords size={26} aria-hidden />,
    title: "طناب‌کشی و مرور اشتباهات",
    text: "هر برد طناب را به سمت تو می‌کشد و در پایان مسابقه می‌توانی همهٔ سؤالات و پاسخ‌های درست را مرور کنی.",
  },
];

export function DuelGame() {
  const g = useLocalDuel();

  return (
    <>
      {g.phase === "setup" && (
        <DuelSetupView
          best={g.best}
          opponentMode={g.opponentMode}
          onModeChange={g.setOpponentMode}
          botPersona={g.botPersona}
          onPersonaChange={g.setBotPersona}
          p1Name={g.p1Name}
          onP1NameChange={g.setP1Name}
          p2Name={g.p2Name}
          onP2NameChange={g.setP2Name}
          name2={g.name2}
          lesson={g.lesson}
          onLessonChange={g.setLesson}
          lessons={g.lessons}
          countFor={g.countFor}
          cat={g.cat}
          onCatChange={g.setCat}
          rounds={g.rounds}
          onRoundsChange={g.setRounds}
          onStart={g.start}
        />
      )}

      {g.phase === "done" && (
        <div className="mx-auto max-w-xl space-y-3.5">
          <ResultScreen
            game={GAME_KEY}
            gameName="دوئل دونفره (روی یک دستگاه)"
            title={g.winner === -1 ? "مساوی!" : `${g.winner === 0 ? g.name1 : g.name2} برد!`}
            stars={calcDuelStars(g.wins1, g.wins2)}
            isRecord={g.isRecord}
            stats={[
              { label: `امتیاز ${g.name1}`, value: faNum(g.wins1), icon: <Swords size={16} className="text-emerald-600 dark:text-emerald-400" /> },
              { label: `امتیاز ${g.name2}`, value: faNum(g.wins2), icon: <Swords size={16} className="text-amber-500" /> },
              { label: "مدت", value: fmtTime(g.matchSecs), icon: <Timer size={16} className="text-teal-500" /> },
            ]}
            onReplay={g.start}
            onExit={() => g.setPhase("setup")}
            exitLabel="تنظیمات"
          />
          {g.opponentMode === "bot" && (
            <DuelLocalChallengeBtn
              bookId={g.activeBookId}
              lesson={g.lesson}
              cat={g.cat}
              name1={g.name1}
              name2={g.name2}
              wins1={g.wins1}
              wins2={g.wins2}
              matchSecs={g.matchSecs}
              reviewLog={g.reviewLog}
              p1Deltas={g.p1Deltas}
            />
          )}
          <DuelReviewList
            entries={g.reviewLog}
            srsAddedCount={g.srsAddedCount}
            title="مرور سؤالات و اشتباهات این دوئل"
          />
        </div>
      )}

      {g.phase === "playing" && (
        <GameShell
          title={`دور ${faNum(g.roundNum)} از ${faNum(g.rounds)}`}
          icon={<Swords className="h-4 w-4 text-emerald-500" />}
          stats={
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold tabular-nums">
              <span className="hidden items-center gap-1 text-muted-foreground sm:inline-flex">
                <span className="max-w-24 truncate text-emerald-700 dark:text-emerald-300">{g.name1}: {faNum(g.wins1)}</span>
                <span>|</span>
                <span className="max-w-24 truncate text-amber-800 dark:text-amber-300">{g.name2}: {faNum(g.wins2)}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-foreground sm:hidden">
                <span className="text-emerald-700 dark:text-emerald-300">{faNum(g.wins1)}</span>
                <span className="text-muted-foreground">–</span>
                <span className="text-amber-800 dark:text-amber-300">{faNum(g.wins2)}</span>
              </span>
              <span
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-md border px-1.5 text-[11px] font-black tabular-nums",
                  g.timeLeft <= 3 ? "border-rose-500/50 text-rose-700 dark:text-rose-400" : "border-emerald-500/45 text-emerald-700 dark:text-emerald-300",
                )}
              >
                <Timer size={11} aria-hidden />
                {faNum(g.timeLeft)}ث
              </span>
            </div>
          }
          liveMsg={g.liveMsg}
          paused={g.paused}
          onPauseToggle={g.togglePause}
          muted={g.muted}
          onMuteToggle={g.onMuteToggle}
          onHelp={g.handleHelp}
          onExit={g.handleExitClick}
        >
          {g.q && (
            <DuelPlayBoard
              q={g.q}
              opponentMode={g.opponentMode}
              botPersona={g.botPersona}
              botStatusFa={g.botStatusFa}
              name1={g.name1}
              name2={g.name2}
              wins1={g.wins1}
              wins2={g.wins2}
              streak1={g.streak1}
              streak2={g.streak2}
              rounds={g.rounds}
              p1Order={g.p1Order}
              p2Order={g.p2Order}
              p1Pick={g.p1Pick}
              p2Pick={g.p2Pick}
              result={g.result}
              onPick={g.pick}
            />
          )}
        </GameShell>
      )}

      <GameExitGuard
        open={g.exitAsk}
        onOpenChange={g.handleExitOpenChange}
        onConfirm={g.confirmExit}
        title="از مسابقهٔ دوئل خارج می‌شوی؟"
        description="امتیاز دور فعلی هنوز ثبت نشده — با خروج به صفحهٔ تنظیمات برمی‌گردی."
      />

      <TutorialOverlay
        game={GAME_KEY}
        steps={DUEL_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
