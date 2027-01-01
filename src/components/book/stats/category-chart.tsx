"use client";

import { lazy, Suspense } from "react";
import { Play, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CategoryPoint } from "./analytics-shared";

const LazyCategoryBarChart = lazy(() =>
  import("../stats-charts").then((m) => ({ default: m.CategoryBarChart })),
);

export function CategoryChartCard({
  byCategory,
  onStartQuiz,
}: {
  byCategory: CategoryPoint[];
  onStartQuiz?: () => void;
}) {
  return (
    <Card className="rise-in rise-in-1 lg:col-span-2">
      <CardContent className="p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold">
          <Target size={15} className="text-amber-500" aria-hidden />
          میانگین دقت به تفکیک دسته
        </p>
        {byCategory.length > 0 ? (
          <div className="h-56" dir="ltr">
            <Suspense
              fallback={
                <div className="h-56 w-full animate-pulse rounded-xl bg-muted/40" />
              }
            >
              <LazyCategoryBarChart data={byCategory} />
            </Suspense>
          </div>
        ) : (
          <div className="flex h-56 flex-col items-center justify-center gap-2.5 text-center text-xs text-muted-foreground">
            <Target size={24} className="opacity-45" aria-hidden />
            <p>هنوز آزمونی در این کتاب ثبت نشده است.</p>
            {onStartQuiz && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onStartQuiz}
                className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Play size={13} aria-hidden />
                شروع اولین آزمون
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
