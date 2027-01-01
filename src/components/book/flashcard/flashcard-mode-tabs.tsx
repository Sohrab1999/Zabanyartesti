"use client";

import { Layers, Puzzle } from "lucide-react";
import { cn } from "@/lib/utils";

export function FlashcardModeTabs({
  tab,
  onSelect,
}: {
  tab: "cards" | "match";
  onSelect: (next: "cards" | "match") => void;
}) {
  const tabCls = (active: boolean, activeCls: string) =>
    cn(
      "flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[13px] font-black transition-all",
      active ? activeCls : "text-muted-foreground hover:text-foreground",
    );

  return (
    <div
      className="mx-auto grid max-w-xl grid-cols-2 gap-1.5 rounded-2xl border bg-muted/50 p-1.5 md:max-w-2xl"
      role="tablist"
      aria-label="حالت تمرین"
    >
      <button
        type="button"
        role="tab"
        aria-selected={tab === "cards"}
        onClick={() => onSelect("cards")}
        className={tabCls(tab === "cards", "bg-card text-primary shadow-md shadow-primary/10")}
      >
        <Layers size={15} aria-hidden /> فلاش‌کارت SRS
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "match"}
        onClick={() => onSelect("match")}
        className={tabCls(tab === "match", "bg-card text-amber-600 shadow-md shadow-amber-500/10 dark:text-amber-400")}
      >
        <Puzzle size={15} aria-hidden /> بازی تطبیق
      </button>
    </div>
  );
}
