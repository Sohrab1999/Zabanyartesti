"use client";

import { useMemo, useState } from "react";
import { Eye, Table2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faNum } from "@/lib/class-store";
import { analyzeGrammarTable } from "@/lib/grammar-presentation/table-layout-analyzer";
import { cn } from "@/lib/utils";
import { ClickableEnText } from "../../word-lookup";

function CellValue({
  text, isLtr, hidden, revealed, onToggle,
}: {
  text: string; isLtr: boolean; hidden: boolean; revealed: boolean; onToggle: () => void;
}) {
  if (isLtr) {
    return (
      <bdi dir="ltr" className="inline-block">
        <ClickableEnText
          text={text}
          highlightTargets
          className="font-en text-left text-[14px] font-semibold leading-6 text-foreground [&_.lookup-word]:px-0 [&_.lookup-word]:mx-0"
        />
      </bdi>
    );
  }
  if (!hidden) return <span className="text-[13.5px] leading-6 text-foreground/85">{text}</span>;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={revealed}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      <span className={cn("text-[13.5px] leading-6 text-muted-foreground transition-all", !revealed && "select-none opacity-65 blur-[4px]")}>
        {text}
      </span>
      {!revealed && <Eye size={12} className="shrink-0 text-primary" aria-hidden />}
    </button>
  );
}

/**
 * رندر هوشمند جداول گرامری با رعایت اصل مجاورت فضایی (Spatial Contiguity):
 * ۴ستونهٔ جفتی ← شبکهٔ کارت‌های جفتی | ۲ستونه ← تراز هم‌جوار | عمومی ← جدول استاندارد هم‌جهت.
 */
export function GrammarSmartTable({
  title, headers, rows, hideTranslations = false,
}: {
  title?: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
  hideTranslations?: boolean;
}) {
  const analyzed = useMemo(() => analyzeGrammarTable(headers, rows), [headers, rows]);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <section className="space-y-2.5" data-table-layout={analyzed.layout}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {title && (
          <h4 className="flex items-center gap-1.5 text-[14.5px] font-bold text-foreground">
            <Table2 size={15} className="shrink-0 text-primary" aria-hidden />
            <span>{title}</span>
          </h4>
        )}
        {analyzed.layout === "paired-grid" && (
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {faNum(analyzed.pairs.length)} مورد
          </span>
        )}
      </div>

      {analyzed.layout === "paired-grid" && (
        <div className="rounded-xl border border-border/80 bg-card/40 px-4 py-1">
          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {analyzed.pairs.map((pair, idx) => {
              const key = `p-${idx}`;
              const hideSec = hideTranslations && pair.primaryDir === "ltr" && pair.secondaryDir === "rtl";
              return (
                <div key={key} className="flex items-baseline justify-between gap-3 border-b border-border/50 py-2.5 last:border-b-0">
                  <CellValue text={pair.primary} isLtr={pair.primaryDir === "ltr"} hidden={false} revealed onToggle={() => {}} />
                  <CellValue text={pair.secondary} isLtr={pair.secondaryDir === "ltr"} hidden={hideSec} revealed={Boolean(revealed[key])} onToggle={() => toggle(key)} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {analyzed.layout === "compact-two-col" && (
        <div className="max-w-xl overflow-hidden rounded-xl border border-border/80 bg-card/40">
          <div className="grid grid-cols-[minmax(0,42%)_minmax(0,58%)] border-b border-border/70 bg-muted/50 px-4 py-2.5 text-xs font-bold text-muted-foreground">
            <span className="text-right">{analyzed.headers[0]}</span>
            <span className="text-right">{analyzed.headers[1]}</span>
          </div>
          <div className="divide-y divide-border/55">
            {analyzed.rows.map(([c0, c1], rIdx) => {
              const key = `r-${rIdx}`;
              const hideCol1 = hideTranslations && analyzed.colDirections[0] === "ltr" && analyzed.colDirections[1] === "rtl";
              return (
                <div key={key} className="grid grid-cols-[minmax(0,42%)_minmax(0,58%)] items-baseline gap-x-3 px-4 py-2.5 transition-colors hover:bg-muted/25">
                  <div className="min-w-0 text-right">
                    <CellValue text={c0} isLtr={analyzed.colDirections[0] === "ltr"} hidden={false} revealed onToggle={() => {}} />
                  </div>
                  <div className="min-w-0 text-right">
                    <CellValue text={c1} isLtr={analyzed.colDirections[1] === "ltr"} hidden={hideCol1} revealed={Boolean(revealed[key])} onToggle={() => toggle(key)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {analyzed.layout === "standard" && (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/40">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/55">
                {analyzed.headers.map((h, hi) => (
                  <TableHead key={`${hi}-${h}`} className={cn("whitespace-nowrap text-xs font-bold text-muted-foreground", analyzed.colDirections[hi] === "ltr" ? "text-left" : "text-right")}>
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {analyzed.rows.map((row, ri) => (
                <TableRow key={ri}>
                  {row.map((cell, ci) => {
                    const isLtr = analyzed.colDirections[ci] === "ltr";
                    return (
                      <TableCell key={ci} dir={isLtr ? "ltr" : undefined} className={cn("align-top whitespace-normal py-2.5", isLtr ? "text-left" : "text-right")}>
                        <CellValue text={cell} isLtr={isLtr} hidden={false} revealed onToggle={() => {}} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
