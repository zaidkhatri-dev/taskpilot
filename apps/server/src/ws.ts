import type { IncomingMessage } from "node:http";
import type { Socket } from "node:net";
import type { Request, Response } from "express";
import { sessionHandler } from "@/middlewares/session/session.js";
import { requireOrigin, getWsError } from "@/utils/ws/ws.js";
import { AppError } from "@/errors/app-error/app-error.js";
import { roomWss } from "./board-wss.js";

const loadSession = (request: IncomingMessage) =>
  new Promise<Request["session"]>((resolve, reject) => {
    const req = request as Request;

    // there's no real response during an upgrade, so pass an empty object
    sessionHandler(req, {} as Response, (error?: unknown) => {
      if (error) reject(error);
      else resolve(req.session);
    });
  });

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
    if (pathname !== "/board/active-users") {
      throw new AppError("Not found", 404);
    }

    const session = await loadSession(request);
    if (!session.userId || !session.email || !session?.isOnboarded) {
      throw new AppError("Unauthorized access", 401);
    }

    roomWss.handleUpgrade(request, socket, head, (ws) => {
      roomWss.emit("connection", ws, request);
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
