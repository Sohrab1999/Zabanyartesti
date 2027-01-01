"use client";

import { useMemo, useState } from "react";
import { Mic, MessagesSquare, Repeat2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBook, useBookData } from "@/lib/book-context";
import { faNum } from "@/components/book/games/shared";
import { SayItPractice } from "./speaking/say-it";
import { RoleplayPractice } from "./speaking/roleplay-view";
import { ShadowingPractice } from "./speaking/shadowing-view";
import { computeSpeakingStudioSummary } from "./speaking/speaking-prefs";
import { useSpeakingStudioPrefs } from "./speaking/speaking-prefs-store";

type SpeakingTab = "say-it" | "roleplay" | "shadowing";

const TABS: {
  id: SpeakingTab;
  label: string;
  icon: React.ComponentType<{ size?: number | string }>;
  hint: string;
}[] = [
  { id: "say-it", label: "بگو ببینم", icon: Mic, hint: "تلفظ واژه‌ها و جمله نمونه را بگو و نمرهٔ کلمه‌به‌کلمه بگیر" },
  { id: "roleplay", label: "مکالمه نقش‌محور", icon: MessagesSquare, hint: "جای یکی از شخصیت‌های کتاب حرف بزن" },
  { id: "shadowing", label: "شنیدار و تکرار", icon: Repeat2, hint: "گوش بده، تکرار کن و نمرهٔ تلفظ بگیر" },
];

export function SpeakingView() {
  const { bookId } = useBook();
  const data = useBookData();
  const [tab, setTab] = useState<SpeakingTab>("say-it");
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  const prefs = useSpeakingStudioPrefs(bookId);

  const summary = useMemo(
    () => computeSpeakingStudioSummary(data.vocab.all, prefs),
    [data.vocab.all, prefs],
  );

  return (
    <div className="space-y-4">
      <header className="space-y-2 text-center">
        <div className="space-y-1">
          <h1 className="flex items-center justify-center gap-2 text-xl font-black">
            <Mic size={20} className="text-primary" aria-hidden />
            استودیو گفتار و تلفظ
          </h1>
          <p className="text-xs text-muted-foreground">{active.hint}</p>
        </div>

        <div
          aria-label="خلاصه پیشرفت گفتاری"
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs tabular-nums text-muted-foreground"
        >
          <span className="font-bold text-foreground">
            تمرین‌شده: {faNum(summary.practicedWords)} از {faNum(summary.totalWords)} واژه
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            مسلط (۸۰٪+): {faNum(summary.masteredWords)}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            میانگین: {summary.avgScore === null ? "—" : `${faNum(summary.avgScore)}٪`}
          </span>
        </div>
      </header>

      <div
        className="mx-auto flex w-fit max-w-full gap-1 rounded-xl border bg-card p-1"
        role="tablist"
        aria-label="بخش‌های گفتار"
      >
        {TABS.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "secondary" : "ghost"}
            size="sm"
            role="tab"
            aria-selected={tab === t.id}
            className="min-h-11 gap-1.5"
            onClick={() => setTab(t.id)}
          >
            <t.icon size={15} />
            <span className="whitespace-nowrap">{t.label}</span>
          </Button>
        ))}
      </div>

      <div role="tabpanel" aria-label={active.label}>
        {tab === "say-it" && <SayItPractice />}
        {tab === "roleplay" && <RoleplayPractice />}
        {tab === "shadowing" && <ShadowingPractice />}
      </div>
    </div>
  );
}
