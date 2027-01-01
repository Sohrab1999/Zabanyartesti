"use client";

import { CommandGroup, CommandItem } from "@/components/ui/command";
import type { BookId } from "@/data/books/types";
import { splitHighlightSegments } from "@/lib/search-normalizer";
import { faNum } from "@/lib/utils";
import { TYPE_ICON, TYPE_LABEL, type SearchHit } from "../global-search-types";
import type { PrioritizedBookSearchResult } from "./global-search-helpers";

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = splitHighlightSegments(text, query);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.match ? (
          <mark key={idx} className="rounded bg-primary/15 px-0.5 text-foreground">
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  );
}

function formatHitMeta(hit: SearchHit): string {
  const typeText = TYPE_LABEL[hit.type];
  if (typeof hit.lesson === "number" && hit.lesson > 0) {
    return `${typeText} · درس ${faNum(hit.lesson)}`;
  }
  return typeText;
}

export function BookSearchResultsList({
  query,
  books,
  onSelectHit,
}: {
  query: string;
  books: readonly PrioritizedBookSearchResult[];
  onSelectHit: (hit: SearchHit, bookId: BookId) => void;
}) {
  return (
    <>
      {books.map((book) => (
        <CommandGroup
          key={book.id}
          heading={
            <span className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span aria-hidden>{book.emoji}</span>
                <span>{book.gradeLabel}</span>
              </span>
              {book.isActiveBook && (
                <span className="text-[11px] font-bold text-primary">کتاب فعال شما</span>
              )}
            </span>
          }
        >
          {book.hits.map((hit, i) => {
            const Icon = TYPE_ICON[hit.type];
            return (
              <CommandItem
                key={`${book.id}-${hit.type}-${i}`}
                value={`${book.id}-${hit.type}-${i}-${hit.title}`}
                onSelect={() => onSelectHit(hit, book.id)}
                className="gap-2.5 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold" dir="auto">
                    <HighlightedText text={hit.title} query={query} />
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground" dir="auto">
                    <HighlightedText text={hit.subtitle} query={query} />
                  </span>
                </span>
                <span className="shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {formatHitMeta(hit)}
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      ))}
    </>
  );
}
