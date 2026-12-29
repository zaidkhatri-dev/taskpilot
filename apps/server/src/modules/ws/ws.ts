import { WebSocketServer } from "ws";

const boardWss = new WebSocketServer({ noServer: true });

boardWss.on("connection", (ws: WebSocket, userId: string, boardId: string) => {
  ws.send("Hello from board ws server!");
});

export { boardWss };
