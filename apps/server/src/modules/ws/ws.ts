import { WebSocketServer } from "ws";
import { WebSocket } from "ws";
import { getUserProfiles } from "./repository.js";
import { BoardMap } from "@/types/ws.js";
import { serverConfig } from "@/config.js";
import type { ActiveUsersResponse } from "@repo/shared/contracts/response/ws";

const boardWss = new WebSocketServer({ noServer: true });
const boards: BoardMap = new Map();

const broadcastActiveUsers = async (boardId: string) => {
  const room = boards.get(boardId);
  if (!room) return;

  const userIds = [...room.keys()];
  const users = await getUserProfiles(userIds);

  // someone joined or left during the query, so a newer broadcast will handle it
  const current = boards.get(boardId);
  if (
    !current ||
    current.size !== userIds.length ||
    !userIds.every((id) => current.has(id))
  ) {
    return;
  }

  for (const [recipientId, sockets] of current) {
    const payload: ActiveUsersResponse = {
      type: "active-users",
      data: users.filter((user) => user.id !== recipientId),
    };
    const message = JSON.stringify(payload);

    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) ws.send(message);
    }
  }
};

const alive = new WeakSet<WebSocket>();

boardWss.on(
  "connection",
  async (ws: WebSocket, userId: string, boardId: string) => {
    const room = boards.get(boardId) ?? new Map<string, Set<WebSocket>>();
    const sockets = room.get(userId) ?? new Set<WebSocket>();
    boards.set(boardId, room.set(userId, sockets.add(ws)));

    alive.add(ws);
    ws.on("pong", () => alive.add(ws));
    ws.on("error", console.error);

    ws.on("close", async () => {
      sockets.delete(ws);
      if (sockets.size === 0) room.delete(userId);
      if (room.size === 0) boards.delete(boardId);
      try {
        await broadcastActiveUsers(boardId);
      } catch (error) {
        console.error(error);
      }
    });

    try {
      await broadcastActiveUsers(boardId);
    } catch (error) {
      console.error(error);
    }
  },
);

setInterval(() => {
  for (const ws of boardWss.clients) {
    if (!alive.has(ws)) {
      ws.terminate(); // triggers "close"
      continue;
    }
    alive.delete(ws);
    ws.ping();
  }
}, serverConfig.WS_PING_INTERVAL).unref();

export { boardWss };
