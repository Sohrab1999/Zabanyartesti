import { createServer } from "http";
import { Server, type Socket } from "socket.io";
import { PORT } from "./duel-types";
import { emitError, now, rooms, socketToRoom, touch } from "./duel-room-store";
import { createDuelEngine } from "./duel-game-loop";
import { attachRoomHandlers } from "./duel-room-handlers";

const httpServer = createServer();
const io = new Server(httpServer, {
  path: "/",
  cors: { origin: "*", methods: ["GET", "POST"] },
  pingTimeout: 60000,
  pingInterval: 25000,
});

const engine = createDuelEngine(io);

io.on("connection", (socket: Socket) => {
  attachRoomHandlers(io, socket, engine);

  socket.on("start", () => {
    const ctx = socketToRoom.get(socket.id);
    const room = ctx ? rooms.get(ctx.code) : undefined;
    if (!ctx || !room) return;
    if (room.hostId !== ctx.playerId) { emitError(socket, "فقط میزبان می‌تواند دوئل را شروع کند"); return; }
    if (room.state !== "lobby") { emitError(socket, "بازی قبلاً شروع شده است"); return; }
    if (room.players.size < 2 || [...room.players.values()].some((p) => !p.connected)) {
      emitError(socket, "حریف هنوز آنلاین نیست — منتظر بمان");
      return;
    }
    room.startedAt = now();
    touch(room);
    engine.startQuestion(room);
  });

  socket.on("answer", (raw: unknown) => {
    const data = (raw ?? {}) as { index?: unknown; choice?: unknown };
    const ctx = socketToRoom.get(socket.id);
    const room = ctx ? rooms.get(ctx.code) : undefined;
    if (!ctx || !room || room.state !== "playing" || room.phase !== "question" || !room.current) return;
    if (typeof data.index !== "number" || data.index !== room.currentIndex) return;
    const q = room.pack[room.currentIndex];
    const choice = typeof data.choice === "number" && Number.isInteger(data.choice) ? data.choice : -1;
    if (choice < 0 || choice >= q.options.length) return;
    const p = room.players.get(ctx.playerId);
    if (!p || !p.connected || room.answers.has(p.id)) return;
    engine.registerAnswer(room, p, choice);
  });

  socket.on("rematch", () => {
    const ctx = socketToRoom.get(socket.id);
    const room = ctx ? rooms.get(ctx.code) : undefined;
    if (!ctx || !room || room.hostId !== ctx.playerId || room.state !== "ended") return;
    for (const p of room.players.values()) { p.score = 0; p.correct = 0; p.lastDelta = 0; p.lastCorrect = true; }
    room.currentIndex = 0;
    room.startedAt = now();
    touch(room);
    engine.emitToAll(room, "rematch", { message: "دور دوباره با همان سؤال‌ها شروع شد!" });
    engine.broadcastRoom(room);
    engine.startQuestion(room);
  });

  socket.on("disconnect", () => engine.detachSocket(socket.id));
  socket.on("error", (err: unknown) => console.error(`[duel] socket error (${socket.id}):`, err));
});

engine.startCleanupLoop();
httpServer.listen(PORT, () => console.log(`[duel] دوئل آنلاین آماده است — پورت ${PORT}`));
process.on("SIGTERM", () => httpServer.close(() => process.exit(0)));
process.on("SIGINT", () => httpServer.close(() => process.exit(0)));
