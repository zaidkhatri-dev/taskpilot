import type { IncomingMessage } from "node:http";
import type { Socket } from "node:net";
import { requireOrigin, getWsError } from "@/utils/ws/ws.js";
import { AppError } from "@/errors/app-error/app-error.js";
import { boardWss } from "./ws.js";
import { activeUsersPathSchema } from "@repo/validation/ws";
import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";
import { getBoardInWorkspace } from "./repository.js";
import { checkPermission } from "@repo/shared/utility/workspace";
import { getDelKeyAndValue } from "@/modules/auth/repository.js";
import { getWSTokenKey } from "@/utils/redis/redis.js";
import { hashToken } from "@/utils/crypto/crypto.js";

const ACTIVE_USERS_PATH =
  /^\/ws\/v1\/workspaces\/(?<workspaceId>[^/]+)\/boards\/(?<boardId>[^/]+)\/active-users$/;

const checkAuth = async (
  token: string,
  workspaceId: string,
  boardId: string,
) => {
  const hashedToken = hashToken(token);
  const WS_KEY = getWSTokenKey(hashedToken);
  const userId = await getDelKeyAndValue(WS_KEY);

  if (!userId) {
    throw new AppError("Unauthorized access", 401);
  }

  const [membership, board] = await Promise.all([
    getUserWorkspaceMembershipFromIds(workspaceId, userId),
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

  return { userId };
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

    const { pathname, searchParams } = new URL(
      request.url ?? "/",
      "http://localhost",
    );
    const match = pathname.match(ACTIVE_USERS_PATH);
    if (!match) {
      throw new AppError("Not found", 404);
    }

    const token = searchParams.get("token");

    const params = activeUsersPathSchema.safeParse({
      ...match.groups,
      token,
    });
    if (!params.success) {
      throw new AppError("Invalid request parameters", 400);
    }

    const { workspaceId, boardId, token: wsToken } = params.data;

    const { userId } = await checkAuth(wsToken, workspaceId, boardId);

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
