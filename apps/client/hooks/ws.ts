"use client";

import { useEffect, useState } from "react";
import { subscribeBoardActiveUsers } from "@/lib/services/ws";
import { generateWSToken } from "@/lib/services/auth";
import { toast } from "@/components/ui/toast";
import type { ActiveUserData } from "@repo/shared/contracts/response/ws";
import { clientConfig } from "@/client-config";

interface ActiveUsersState {
  boardKey: string;
  users: ActiveUserData[];
  isConnected: boolean;
}

/**
 * Subscribes to live active users on a board over WebSocket with automatic
 * exponential-backoff reconnection.
 */
export function useBoardActiveUsers(
  workspaceId: string,
  boardId: string,
  enabled = true,
) {
  const boardKey = `${workspaceId}:${boardId}`;
  const canSubscribe = enabled && Boolean(workspaceId) && Boolean(boardId);

  const [state, setState] = useState<ActiveUsersState>({
    boardKey,
    users: [],
    isConnected: false,
  });

  useEffect(() => {
    if (!canSubscribe) return;

    let isDisposed = false;
    let reconnectAttempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let unsubscribe: (() => void) | null = null;

    function scheduleReconnect() {
      const delay = Math.min(
        clientConfig.WS_INITIAL_RECONNECT_DELAY_MS * 2 ** reconnectAttempt,
        clientConfig.WS_MAX_RECONNECT_DELAY_MS,
      );
      reconnectAttempt += 1;
      reconnectTimer = setTimeout(connect, delay);
    }

    async function connect() {
      if (isDisposed) return;

      try {
        const result = await generateWSToken();
        if (isDisposed) return;

        if (result.status === 401 || result.status === 403) {
          toast.add({
            description: result.message || "Unauthorized access",
            type: "error",
          });
          return;
        }

        if (!result.success || !result.data?.token) {
          scheduleReconnect();
          return;
        }

        unsubscribe = subscribeBoardActiveUsers({
          workspaceId,
          boardId,
          token: result.data.token,
          onOpen: () => {
            if (isDisposed) return;
            reconnectAttempt = 0;
            setState((prev) => ({
              boardKey,
              users: prev.boardKey === boardKey ? prev.users : [],
              isConnected: true,
            }));
          },
          onUsers: (users) => {
            if (isDisposed) return;
            setState({
              boardKey,
              users,
              isConnected: true,
            });
          },
          onClose: () => {
            if (isDisposed) return;
            setState((prev) => ({
              boardKey,
              users: prev.boardKey === boardKey ? prev.users : [],
              isConnected: false,
            }));
            scheduleReconnect();
          },
        });
      } catch {
        if (isDisposed) return;
        scheduleReconnect();
      }
    }

    void connect();

    return () => {
      isDisposed = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      unsubscribe?.();
    };
  }, [workspaceId, boardId, boardKey, canSubscribe]);

  const isCurrentBoard = canSubscribe && state.boardKey === boardKey;

  return {
    activeUsers: isCurrentBoard ? state.users : [],
    isConnected: isCurrentBoard ? state.isConnected : false,
  };
}
