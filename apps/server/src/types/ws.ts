import type { WebSocket } from "ws";

export type SocketSet = Set<WebSocket>;
export type RoomMap = Map<string, SocketSet>;
export type BoardMap = Map<string, RoomMap>;

export type WSType = "active-users";
export interface WSPayload<T> {
  type: WSType;
  data: T;
}
