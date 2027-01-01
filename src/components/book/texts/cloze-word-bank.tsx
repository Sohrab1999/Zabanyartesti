"use client";

import { cn } from "@/lib/utils";
import type { ReaderThemeTokens } from "./story-media";
import type { ClozeBankItem } from "./reading-cloze-engine";

interface ClozeWordBankProps {
  items: readonly ClozeBankItem[];
  usedTokenIds: ReadonlySet<string>;
  selectedTokenId: string | null;
  hasSelectedBlank: boolean;
  tokens: ReaderThemeTokens;
  onSelectToken: (item: ClozeBankItem) => void;
}

export function ClozeWordBank({
  items,
  usedTokenIds,
  selectedTokenId,
  hasSelectedBlank,
  tokens,
  onSelectToken,
}: ClozeWordBankProps) {
  return (
    <div className={cn("space-y-2 rounded-xl border p-3.5", tokens.divider, tokens.subtlePanel)}>
      <p className={cn("text-[11.5px] font-bold", tokens.mutedText)}>
        {hasSelectedBlank
          ? "حالا واژهٔ درست را از بانک زیر انتخاب کن:"
          : "یک جای‌خالی را انتخاب کن یا روی یکی از واژه‌های زیر بزن:"}
      </p>
      <div
        dir="ltr"
        className="flex flex-wrap items-center justify-start gap-2"
        role="group"
        aria-label="بانک واژگان تمرین جای‌خالی"
      >
        {items.map((item) => {
          const isUsed = usedTokenIds.has(item.tokenId);
          const isSelected = selectedTokenId === item.tokenId;
          return (
            <button
              key={item.tokenId}
              type="button"
              disabled={isUsed}
              onClick={() => onSelectToken(item)}
              aria-pressed={isSelected}
              className={cn(
                "font-en min-h-9 rounded-lg border px-3 py-1.5 text-[13.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                isUsed && "cursor-not-allowed opacity-35 line-through",
                !isUsed && isSelected && "border-primary bg-primary text-primary-foreground",
                !isUsed && !isSelected && cn(tokens.surface, tokens.proseText, "hover:border-primary/60"),
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
