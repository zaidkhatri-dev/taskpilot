import type { IncomingMessage } from "node:http";
import type { Socket } from "node:net";
import type { Request, Response } from "express";
import { sessionHandler } from "@/middlewares/session/session.js";
import { requireOrigin, getWsError } from "@/utils/ws/ws.js";
import { AppError } from "@/errors/app-error/app-error.js";
import { boardWss } from "./ws.js";
import { activeUsersPathSchema } from "@repo/validation/ws";
import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";
import { getBoardInWorkspace } from "./repository.js";
import { checkPermission } from "@repo/shared/utility/workspace";

const ACTIVE_USERS_PATH =
  /^\/ws\/v1\/workspaces\/(?<workspaceId>[^/]+)\/boards\/(?<boardId>[^/]+)\/active-users$/;

const loadSession = (request: IncomingMessage) =>
  new Promise<Request["session"]>((resolve, reject) => {
    const req = request as Request;

    // there's no real response during an upgrade, so pass an empty object
    sessionHandler(req, {} as Response, (error?: unknown) => {
      if (error) reject(error);
      else resolve(req.session);
    });
  });

const checkAuth = async (
  request: IncomingMessage,
  workspaceId: string,
  boardId: string,
) => {
  const session = await loadSession(request);
  if (!session.userId || !session.email || !session.isOnboarded) {
    throw new AppError("Unauthorized access", 401);
  }

  const [membership, board] = await Promise.all([
    getUserWorkspaceMembershipFromIds(workspaceId, session.userId),
    getBoardInWorkspace(workspaceId, boardId),
  ]);

  if (!membership) {
    throw new AppError("Forbidden", 403);
  }

  if (!checkPermission("board:active-users", membership.role)) {
    throw new AppError("Forbidden", 403);
  }

  if (!board) {
    throw new AppError("Board not found", 404);
  }

  return { userId: session.userId };
};

export const wsUpgradeHandler = async (
  request: IncomingMessage,
  socket: Socket,
  head: Buffer,
) => {
  socket.on("error", console.error);

  try {
    const { origin } = request.headers;
    if (!origin || !requireOrigin(origin)) {
      throw new AppError("Origin not allowed", 403);
    }

    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const match = pathname.match(ACTIVE_USERS_PATH);
    if (!match) {
      throw new AppError("Not found", 404);
    }

    const params = activeUsersPathSchema.safeParse(match.groups);
    if (!params.success) {
      throw new AppError("Invalid workspace ID or board ID", 400);
    }

    const { workspaceId, boardId } = params.data;

    const { userId } = await checkAuth(request, workspaceId, boardId);

    boardWss.handleUpgrade(request, socket, head, (ws) => {
      boardWss.emit("connection", ws, userId, boardId);
    });
  } catch (error) {
    const known = error instanceof AppError;
    console.error("[WebSocket Error]:", error);

    socket.end(
      getWsError(
        known ? error.statusCode : 500,
        known ? error.message : "Internal server error",
      ),
    );
  }
};
