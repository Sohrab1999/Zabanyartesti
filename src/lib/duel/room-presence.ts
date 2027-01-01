import {
  broadcastRoom,
  buildRoomSnapshot,
  deleteRoom,
  getRoom,
  pruneExpiredRooms,
} from "./room-store";
import type { DuelRoomInternal, DuelRoomSnapshot } from "./room-types";

export type RevealTrigger = (code: string, now: number) => void;

function shouldRevealForConnected(room: DuelRoomInternal): boolean {
  if (room.phase !== "playing" || room.reveal !== null) return false;
  const active = room.players.filter((p) => p.connected);
  return active.length > 0 && active.every((p) => Boolean(room.answers[p.id]));
}

export function setPlayerConnected(
  code: string,
  playerId: string,
  connected: boolean,
  now = Date.now(),
  onRevealNeeded?: RevealTrigger,
): void {
  const room = getRoom(code);
  if (!room) return;
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.connected === connected) return;
  player.connected = connected;
  room.updatedAt = now;
  room.notice = connected ? `${player.name} دوباره متصل شد` : `${player.name} موقتاً قطع شد`;
  broadcastRoom(code, { type: "room_update", payload: buildRoomSnapshot(room, now) });
  if (!connected && shouldRevealForConnected(room)) {
    onRevealNeeded?.(code, now);
  }
}

export function leaveRoom(
  code: string,
  playerId: string,
  now = Date.now(),
  onRevealNeeded?: RevealTrigger,
): void {
  const room = getRoom(code);
  if (!room) return;
  const leaving = room.players.find((p) => p.id === playerId);
  room.players = room.players.filter((p) => p.id !== playerId);
  if (room.players.length === 0) {
    deleteRoom(code);
    return;
  }
  if (room.hostId === playerId) room.hostId = room.players[0]!.id;
  room.notice = leaving ? `${leaving.name} از اتاق خارج شد` : "حریف از اتاق خارج شد";
  room.updatedAt = now;
  broadcastRoom(code, { type: "room_update", payload: buildRoomSnapshot(room, now) });
  if (shouldRevealForConnected(room)) {
    onRevealNeeded?.(code, now);
  }
}

export function getRoomSnapshotForRejoin(code: string, now = Date.now()): DuelRoomSnapshot | null {
  pruneExpiredRooms(now);
  const room = getRoom(code);
  return room ? buildRoomSnapshot(room, now) : null;
}
