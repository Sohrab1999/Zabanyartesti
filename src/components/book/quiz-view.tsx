"use client";

import type { ViewId } from "./app-header";
import { QuizGame } from "./games/quiz";

export function QuizView({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  return <QuizGame onNavigate={onNavigate} showHeader />;
}
