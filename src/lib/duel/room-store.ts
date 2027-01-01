import {
  CHALLENGE_TTL_MS, ROOM_TTL_MS,
  type DuelRoomInternal, type DuelSseEvent, type GhostChallenge,
} from "./room-types";
import { loadPersistedChallenges, savePersistedChallenges } from "./challenge-persistence";
import {
  buildPublicQuestion, buildRoomSnapshot, buildScoresMap,
  generateUniqueChallengeId, generateUniqueRoomCode, makePlayerId,
} from "./room-builders";

export { buildPublicQuestion, buildRoomSnapshot, buildScoresMap, makePlayerId };

export const MAX_ROOMS = 200;
const MAX_CHALLENGES = 400;

export type RoomSubscriber = (event: DuelSseEvent) => void;
interface SubscriberEntry { id: string; playerId: string; send: RoomSubscriber; }
interface DuelStoreState {
  rooms: Map<string, DuelRoomInternal>;
  subscribers: Map<string, Set<SubscriberEntry>>;
  challenges: Map<string, GhostChallenge>;
  challengesHydrated: boolean;
}

declare global { var __visionOneDuelStore: DuelStoreState | undefined; }

function getStore(): DuelStoreState {
  if (!globalThis.__visionOneDuelStore) {
    globalThis.__visionOneDuelStore = {
      rooms: new Map(), subscribers: new Map(), challenges: new Map(), challengesHydrated: false,
    };
  }
  return globalThis.__visionOneDuelStore;
}

function ensureChallengesHydrated(now = Date.now()): void {
  const store = getStore();
  if (store.challengesHydrated) return;
  store.challengesHydrated = true;
  for (const ch of loadPersistedChallenges(now)) store.challenges.set(ch.id, ch);
}

export function clearRoomTimer(room: DuelRoomInternal): void {
  if (room.timer !== null) { clearTimeout(room.timer); room.timer = null; }
}

export function pruneExpiredRooms(now = Date.now()): void {
  const { rooms, subscribers } = getStore();
  for (const [code, room] of rooms.entries()) {
    if (now - room.updatedAt > ROOM_TTL_MS) { clearRoomTimer(room); rooms.delete(code); subscribers.delete(code); }
  }
}

export function pruneExpiredChallenges(now = Date.now()): void {
  ensureChallengesHydrated(now);
  const { challenges } = getStore();
  let removed = false;
  for (const [id, ch] of challenges.entries()) {
    if (now - ch.createdAt > CHALLENGE_TTL_MS) { challenges.delete(id); removed = true; }
  }
  if (removed) savePersistedChallenges(challenges.values(), now);
}

function evictOldestRoomIfNeeded(now = Date.now()): void {
  pruneExpiredRooms(now);
  const { rooms, subscribers } = getStore();
  while (rooms.size >= MAX_ROOMS) {
    let victim: DuelRoomInternal | null = null;
    for (const room of rooms.values()) {
      if (!victim) { victim = room; continue; }
      const vFin = victim.phase === "finished", rFin = room.phase === "finished";
      if ((rFin && !vFin) || (rFin === vFin && room.updatedAt < victim.updatedAt)) victim = room;
    }
    if (!victim) break;
    clearRoomTimer(victim); rooms.delete(victim.code); subscribers.delete(victim.code);
  }
}

export const getRoom = (code: string) => getStore().rooms.get(code);
export const getRoomCount = () => getStore().rooms.size;

export function setRoom(room: DuelRoomInternal, now = Date.now()): void {
  const { rooms } = getStore();
  if (!rooms.has(room.code) && rooms.size >= MAX_ROOMS) evictOldestRoomIfNeeded(now);
  rooms.set(room.code, room);
}

export function getChallenge(id: string, now = Date.now()): GhostChallenge | undefined {
  ensureChallengesHydrated(now);
  return getStore().challenges.get(id);
}

export function deleteRoom(code: string): void {
  const { rooms, subscribers } = getStore();
  const room = rooms.get(code);
  if (room) clearRoomTimer(room);
  rooms.delete(code); subscribers.delete(code);
}

export function setChallenge(ch: GhostChallenge, now = Date.now()): void {
  ensureChallengesHydrated(now);
  const { challenges } = getStore();
  if (challenges.size >= MAX_CHALLENGES) {
    const oldest = challenges.keys().next().value;
    if (oldest) challenges.delete(oldest);
  }
  challenges.set(ch.id, ch);
  savePersistedChallenges(challenges.values(), now);
}

export const generateRoomCode = (): string => generateUniqueRoomCode((c) => getStore().rooms.has(c));

export function generateChallengeId(): string {
  ensureChallengesHydrated();
  return generateUniqueChallengeId((id) => getStore().challenges.has(id));
}

export function subscribeRoom(code: string, playerId: string, send: RoomSubscriber): () => void {
  const { subscribers } = getStore();
  let set = subscribers.get(code);
  if (!set) { set = new Set(); subscribers.set(code, set); }
  const entry: SubscriberEntry = { id: `${playerId}-${Math.random().toString(36).slice(2, 7)}`, playerId, send };
  set.add(entry);
  return () => {
    const cur = subscribers.get(code);
    if (!cur) return;
    cur.delete(entry);
    if (cur.size === 0) subscribers.delete(code);
  };
}

export function broadcastRoom(code: string, event: DuelSseEvent): void {
  const set = getStore().subscribers.get(code);
  if (!set) return;
  for (const sub of set) {
    try { sub.send(event); } catch { /* stream closed */ }
  }
}

export function resetDuelStoreForTests(opts?: { keepHydrationFlag?: boolean }): void {
  const store = getStore();
  for (const room of store.rooms.values()) clearRoomTimer(room);
  store.rooms.clear(); store.subscribers.clear(); store.challenges.clear();
  store.challengesHydrated = opts?.keepHydrationFlag ?? true;
}
