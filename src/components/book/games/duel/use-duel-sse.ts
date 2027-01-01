"use client";

import { useCallback, useEffect, useRef } from "react";
import type { DuelRoomSnapshot } from "@/lib/duel/room-types";
import type { FinishedEvent, QuestionEvent, RevealEvent } from "./engine";
import type { DuelConnectionState } from "./duel-transport-helpers";

export interface DuelSseCallbacks {
  onConnectionState: (s: DuelConnectionState) => void;
  onSnapshot: (snap: DuelRoomSnapshot) => void;
  onQuestion: (q: QuestionEvent & { notice?: string | null }) => void;
  onReveal: (r: RevealEvent) => void;
  onFinished: (f: FinishedEvent) => void;
}

/**
 * مدیریت اتصال EventSource (SSE) برای اتاق زندهٔ دوئل و بازنشانی امن هنگام unmount.
 */
export function useDuelSse(cb: DuelSseCallbacks) {
  const esRef = useRef<EventSource | null>(null);
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  });

  const close = useCallback(() => {
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }
  }, []);

  const connect = useCallback(
    (code: string, playerId: string) => {
      close();
      cbRef.current.onConnectionState("connecting");
      const es = new EventSource(
        `/api/duel/rooms/${code}/events?playerId=${encodeURIComponent(playerId)}`,
      );
      esRef.current = es;

      es.onopen = () => cbRef.current.onConnectionState("connected");
      es.onerror = () => {
        cbRef.current.onConnectionState(
          es.readyState === EventSource.CLOSED ? "offline-fallback" : "reconnecting",
        );
      };

      const onSnap = (ev: MessageEvent) => {
        cbRef.current.onConnectionState("connected");
        cbRef.current.onSnapshot(JSON.parse(ev.data) as DuelRoomSnapshot);
      };
      es.addEventListener("snapshot", onSnap);
      es.addEventListener("room_update", onSnap);
      es.addEventListener("question", (ev) => {
        cbRef.current.onQuestion(
          JSON.parse((ev as MessageEvent).data) as QuestionEvent & { notice?: string | null },
        );
      });
      es.addEventListener("reveal", (ev) => {
        cbRef.current.onReveal(JSON.parse((ev as MessageEvent).data) as RevealEvent);
      });
      es.addEventListener("finished", (ev) => {
        cbRef.current.onFinished(JSON.parse((ev as MessageEvent).data) as FinishedEvent);
      });
    },
    [close],
  );

  useEffect(() => () => close(), [close]);
  return { connect, close };
}
