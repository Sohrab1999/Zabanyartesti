import { getRoomSnapshotForRejoin, setPlayerConnected } from "@/lib/duel/room-engine";
import { subscribeRoom } from "@/lib/duel/room-store";
import type { DuelSseEvent } from "@/lib/duel/room-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEARTBEAT_MS = 15_000;

function formatSse(ev: DuelSseEvent): string {
  return `event: ${ev.type}\ndata: ${JSON.stringify(ev.payload)}\n\n`;
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ code: string }> },
) {
  const { code: rawCode } = await ctx.params;
  const code = String(rawCode ?? "").replace(/\D/g, "").slice(0, 4);
  const url = new URL(req.url);
  const playerId = url.searchParams.get("playerId")?.trim() ?? "";

  if (code.length !== 4 || !playerId) {
    return new Response(JSON.stringify({ error: "کد اتاق یا شناسه بازیکن نامعتبر است" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const initial = getRoomSnapshotForRejoin(code);
  if (!initial) {
    return new Response(JSON.stringify({ error: "اتاق پیدا نشد یا منقضی شده است" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!initial.players.some((p) => p.id === playerId)) {
    return new Response(JSON.stringify({ error: "شما عضو این اتاق نیستید" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const sendRaw = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };

      setPlayerConnected(code, playerId, true);
      const snap = getRoomSnapshotForRejoin(code) ?? initial;
      sendRaw(formatSse({ type: "snapshot", payload: snap }));

      const unsub = subscribeRoom(code, playerId, (ev) => {
        sendRaw(formatSse(ev));
      });

      const heartbeat = setInterval(() => {
        sendRaw(": ping\n\n");
      }, HEARTBEAT_MS);

      const teardown = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        unsub();
        setPlayerConnected(code, playerId, false);
        try {
          controller.close();
        } catch {
          // استریم قبلاً بسته شده است
        }
      };

      cleanup = teardown;
      req.signal.addEventListener("abort", teardown, { once: true });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
