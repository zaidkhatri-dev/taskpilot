import { serverConfig } from "@/config.js";
import { EmptyResponse } from "@repo/shared/contracts/response/common";
import { STATUS_CODES } from "node:http";

export const requireOrigin = (origin: string) => {
  return origin === serverConfig.CORS_ORIGIN;
};

export const getWsError = (code: number, error: string) => {
  const response: EmptyResponse = {
    success: false,
    message: error,
    data: null,
  };

  const body = JSON.stringify(response);

  return (
    `HTTP/1.1 ${code} ${STATUS_CODES[code]}\r\n` +
    `Content-Type: application/json; charset=utf-8\r\n` +
    `Content-Length: ${Buffer.byteLength(body)}\r\n` +
    `Connection: close\r\n` +
    `\r\n${body}`
  );
};
