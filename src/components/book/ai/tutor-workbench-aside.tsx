"use client";

import { BookOpen, Compass, Gauge, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { faNum } from "@/components/book/games/shared";
import { useTutorQuota } from "./ai-quota-store";
import type { TutorTab } from "./tutor-storage";
import { TUTOR_TAB_GUIDES } from "./tutor-tab-config";

interface TutorWorkbenchAsideProps {
  activeTab: TutorTab;
  bookSubtitle: string;
  vocabCount: number;
  mistakeCount: number;
  starters: readonly string[];
  onPickStarter: (prompt: string) => void;
}

export function TutorWorkbenchAside({
  activeTab,
  bookSubtitle,
  vocabCount,
  mistakeCount,
  starters,
  onPickStarter,
}: TutorWorkbenchAsideProps) {
  const quota = useTutorQuota(activeTab);
  const guide = TUTOR_TAB_GUIDES[activeTab];
  const ratio = quota.remaining !== null && quota.limit > 0
    ? Math.max(0, Math.min(100, Math.round((quota.remaining / quota.limit) * 100)))
    : 100;

  return (
    <aside className="space-y-3 xl:sticky xl:top-20" aria-label="راهنما و سهمیهٔ استودیو">
      {activeTab === "chat" && starters.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="space-y-2.5 p-4">
            <p className="flex items-center gap-1.5 text-xs font-black text-primary">
              <Compass size={14} aria-hidden />
              <span>پیشنهاد شروع گفتگو</span>
            </p>
            <div className="space-y-1.5">
              {starters.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onPickStarter(prompt)}
                  className="block w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-right text-xs leading-5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/80 bg-card/70">
        <CardContent className="space-y-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-black text-foreground">
              <Gauge size={14} className="text-primary" aria-hidden />
              <span>سهمیهٔ روزانه</span>
            </p>
            <span className="text-xs font-bold tabular-nums text-muted-foreground">
              {quota.remaining !== null
                ? `${faNum(quota.remaining)} از ${faNum(quota.limit)}`
                : `سقف ${faNum(quota.limit)}`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-sm bg-muted" aria-hidden>
            <div
              className="h-full rounded-sm bg-primary transition-[width] duration-200"
              style={{ width: `${ratio}%` }}
            />
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            {quota.remaining !== null
              ? `${faNum(quota.remaining)} درخواست تا پایان روز به وقت تهران باقی مانده است.`
              : "با اولین درخواست، مقدار باقی‌ماندهٔ سهمیهٔ امروز دقیق نمایش داده می‌شود."}
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/70">
        <CardContent className="space-y-2.5 p-4">
          <p className="flex items-center gap-1.5 text-xs font-black text-foreground">
            <Info size={14} className="text-primary" aria-hidden />
            <span>{guide.title}</span>
          </p>
          <ul className="space-y-1.5 text-xs leading-6 text-muted-foreground">
            {guide.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5 text-xs text-muted-foreground tabular-nums">
            <BookOpen size={13} className="shrink-0 text-primary" aria-hidden />
            <span>{bookSubtitle}</span>
            <span aria-hidden>·</span>
            <span>{faNum(vocabCount)} واژه</span>
            {mistakeCount > 0 && (
              <>
                <span aria-hidden>·</span>
                <span>{faNum(mistakeCount)} خطا</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
