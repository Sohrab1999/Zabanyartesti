import type { Server } from "socket.io";
import { CLEANUP_INTERVAL_MS, CODE_TTL_ENDED_MS, CODE_TTL_LOBBY_MS, GRACE_MS, type Room } from "./duel-types";
import { allBots, deleteRoom, now, rooms, socketToRoom, touch } from "./duel-room-store";
import { pruneRateBuckets } from "./duel-rate-limit";

export function createGraceAndCleanup(
  io: Server,
  emitToSocket: (room: Room, playerId: string, event: string, payload: unknown) => void,
  emitToAll: (room: Room, event: string, payload: unknown) => void,
  broadcastRoom: (room: Room) => void,
) {
  function armGrace(room: Room): void {
    if (room.graceTimer) return;
    const disconnected = [...room.players.values()].filter((p) => !p.connected && p.disconnectedAt);
    if (disconnected.length === 0) return;
    const earliest = Math.min(...disconnected.map((p) => p.disconnectedAt!));
    const wait = Math.max(1_000, earliest + GRACE_MS - now());
    room.graceTimer = setTimeout(() => {
      room.graceTimer = null;
      const t = now();
      let removed = false;
      for (const p of [...room.players.values()]) {
        if (!p.connected && p.disconnectedAt && t - p.disconnectedAt >= GRACE_MS - 250) {
          room.players.delete(p.id);
          removed = true;
        }
      }
      if (room.players.size === 0 || allBots(room)) { deleteRoom(room.code); return; }
      if (removed) broadcastRoom(room);
      if ([...room.players.values()].some((p) => !p.connected)) armGrace(room);
    }, wait);
  }

  function clearGraceIfAllConnected(room: Room): void {
    if (room.graceTimer && [...room.players.values()].every((p) => p.connected)) {
      clearTimeout(room.graceTimer);
      room.graceTimer = null;
    }
  }

  function detachSocket(socketId: string): void {
    const ctx = socketToRoom.get(socketId);
    if (!ctx) return;
    socketToRoom.delete(socketId);
    const room = rooms.get(ctx.code);
    if (!room) return;
    const p = room.players.get(ctx.playerId);
    if (!p || p.socketId !== socketId) return;

    p.connected = false;
    p.socketId = null;
    p.disconnectedAt = now();
    touch(room);

    if (room.state === "lobby") {
      room.players.delete(p.id);
      if (room.players.size === 0 || allBots(room)) { deleteRoom(room.code); return; }
      if (room.hostId === p.id) {
        room.hostId = [...room.players.keys()][0];
        emitToAll(room, "error", { message: "میزبان رفت — میزبانی به بازیکن دیگر رسید", fatal: false });
      }
      broadcastRoom(room);
      return;
    }

    for (const other of room.players.values()) {
      if (other.connected) {
        emitToSocket(room, other.id, "opponent-left", { name: p.name, message: `حریف ${p.name} قطع شد — امتیاز شما حفظ شد` });
      }
    }
    armGrace(room);
  }

  function startCleanupLoop() {
    return setInterval(() => {
      pruneRateBuckets();
      const t = now();
      for (const room of [...rooms.values()]) {
        if (room.players.size === 0 || allBots(room)) {
          if (t - room.createdAt > GRACE_MS) deleteRoom(room.code);
          continue;
        }
        const allOffline = [...room.players.values()].every((p) => !p.connected);
        if (allOffline && t - Math.max(...[...room.players.values()].map((p) => p.disconnectedAt ?? t)) > GRACE_MS + 5_000) {
          deleteRoom(room.code);
          continue;
        }
        const ttl = room.state === "ended" ? CODE_TTL_ENDED_MS : CODE_TTL_LOBBY_MS;
        if (room.state !== "playing" && t - room.lastActivity > ttl) {
          emitToAll(room, "room-closed", { message: "اتاق به‌دلیل بی‌فعالیتی بسته شد" });
          deleteRoom(room.code);
        }
      }
    }, CLEANUP_INTERVAL_MS);
  }

  void io;
  return { clearGraceIfAllConnected, detachSocket, startCleanupLoop };
}
