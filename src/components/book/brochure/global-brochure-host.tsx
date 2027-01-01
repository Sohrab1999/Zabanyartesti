"use client";

import { useEffect, useState } from "react";
import { readUserName } from "@/lib/name-store";
import { useClassSession, useOwnedTeacherClasses } from "@/lib/class-store";
import {
  OPEN_BROCHURE_EVENT,
  type BrochureOpenDetail,
} from "../flashcard/print-brochure-helpers";
import { BrochureSheet } from "../brochure-sheet";

/** میزبان سراسری بروشور معلم (در BookGlobalModals) — با auto-fill خودکار از نشست کلاس معلم */
export function GlobalBrochureHost() {
  const session = useClassSession();
  const ownedClasses = useOwnedTeacherClasses();
  const [state, setState] = useState<{ open: boolean; key: number; prefill?: BrochureOpenDetail }>({
    open: false,
    key: 0,
  });

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<BrochureOpenDetail | undefined>).detail;
      const fallbackClass = session?.role === "teacher" ? session : ownedClasses[0];
      const merged: BrochureOpenDetail = {
        teacherName: detail?.teacherName ?? readUserName(),
        schoolOrClass: detail?.schoolOrClass ?? fallbackClass?.name ?? "",
        classCode: detail?.classCode ?? fallbackClass?.code ?? "",
      };
      setState((prev) => ({ open: true, key: prev.key + 1, prefill: merged }));
    };
    window.addEventListener(OPEN_BROCHURE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_BROCHURE_EVENT, onOpen);
  }, [session, ownedClasses]);

  if (!state.open) return null;
  return (
    <BrochureSheet
      key={state.key}
      open
      initialPrefill={state.prefill}
      onClose={() => setState((prev) => ({ ...prev, open: false }))}
    />
  );
}
