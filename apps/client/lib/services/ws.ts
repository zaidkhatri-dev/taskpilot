"use client";

import { clientConfig } from "@/client-config";
import type {
  ActiveUserData,
  ActiveUsersResponse,
} from "@repo/shared/contracts/response/ws";

export interface SubscribeBoardActiveUsersOptions {
  workspaceId: string;
  boardId: string;
  token: string;
  onUsers: (users: ActiveUserData[]) => void;
  onOpen?: () => void;
  onError?: () => void;
  onClose?: (event: CloseEvent) => void;
}

/**
 * Opens a WebSocket subscription for live active users on a board and returns
 * a cleanup function that closes the socket.
 */
export function subscribeBoardActiveUsers({
  workspaceId,
  boardId,
  token,
  onUsers,
  onOpen,
  onError,
  onClose,
}: SubscribeBoardActiveUsersOptions): () => void {
  const url = `${clientConfig.WS_URL}/workspaces/${workspaceId}/boards/${boardId}/active-users?token=${encodeURIComponent(token)}`;
  const ws = new WebSocket(url);

  ws.addEventListener("open", () => {
    onOpen?.();
  });

  ws.addEventListener("message", (event: MessageEvent<string>) => {
    try {
      const payload = JSON.parse(event.data) as ActiveUsersResponse;
      if (payload.type === "active-users" && Array.isArray(payload.data)) {
        onUsers(payload.data);
      }
    } catch {
      // Ignore malformed WebSocket payloads
    }
  });

  ws.addEventListener("error", () => {
    onError?.();
  });

  ws.addEventListener("close", (event) => {
    onClose?.(event);
  });

  return () => {
    if (
      ws.readyState === WebSocket.OPEN ||
      ws.readyState === WebSocket.CONNECTING
    ) {
      ws.close();
    }
  };
}
