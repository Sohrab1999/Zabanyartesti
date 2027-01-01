"use client";

import type { DuelArenaProps } from "./engine";
import { ArenaSetupView } from "./arena-setup-view";
import { ArenaLobbyView } from "./arena-lobby-view";
import { ArenaPlayingView } from "./arena-play-view";
import { ArenaFinishedView } from "./arena-finish-view";
import { useDuelTransport } from "./use-duel-transport";

export function DuelArena(props: DuelArenaProps = {}) {
  const s = useDuelTransport(props);

  return (
    <div dir="rtl" className="mx-auto w-full min-w-0 max-w-md space-y-3">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {s.liveMsg}
      </div>

      {s.phase === "setup" && <ArenaSetupView s={s} />}
      {s.phase === "lobby" && <ArenaLobbyView s={s} />}
      {s.phase === "playing" && <ArenaPlayingView s={s} />}
      {s.phase === "finished" && <ArenaFinishedView s={s} />}
    </div>
  );
}
