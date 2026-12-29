import { describe, expect, test } from "bun:test";
import { STATUS_CODES } from "node:http";
import { serverConfig } from "@/config.js";
import { getWsError, requireOrigin } from "./ws.js";

describe("ws utils", () => {
  describe("requireOrigin", () => {
    test("returns true when origin matches configured CORS_ORIGIN", () => {
      expect(requireOrigin(serverConfig.CORS_ORIGIN)).toBe(true);
    });

    test("returns false when origin does not match configured CORS_ORIGIN", () => {
      expect(requireOrigin("https://malicious.example.com")).toBe(false);
      expect(requireOrigin(`${serverConfig.CORS_ORIGIN}/`)).toBe(false);
      expect(requireOrigin("")).toBe(false);
    });
  });

  describe("getWsError", () => {
    test("returns a formatted HTTP/1.1 error response with JSON body", () => {
      const code = 401;
      const message = "Unauthorized";
      const result = getWsError(code, message);

      const expectedBody = JSON.stringify({
        success: false,
        message,
        data: null,
      });

      const [headersSection, bodySection] = result.split("\r\n\r\n");

      expect(headersSection).toBe(
        `HTTP/1.1 401 ${STATUS_CODES[401]}\r\n` +
          `Content-Type: application/json; charset=utf-8\r\n` +
          `Content-Length: ${Buffer.byteLength(expectedBody)}\r\n` +
          `Connection: close`,
      );
      expect(bodySection).toBe(expectedBody);
      expect(JSON.parse(bodySection!)).toEqual({
        success: false,
        message,
        data: null,
      });
    });

    test("calculates Content-Length in bytes for multi-byte UTF-8 messages", () => {
      const message = "Access denied — invalid token";
      const result = getWsError(403, message);

      const expectedBody = JSON.stringify({
        success: false,
        message,
        data: null,
      });

      expect(Buffer.byteLength(expectedBody)).toBeGreaterThan(
        expectedBody.length,
      );
      expect(result).toContain(
        `Content-Length: ${Buffer.byteLength(expectedBody)}\r\n`,
      );
    });

    test("uses standard HTTP status text for different status codes", () => {
      expect(getWsError(400, "Bad request")).toStartWith(
        "HTTP/1.1 400 Bad Request\r\n",
      );
      expect(getWsError(404, "Not found")).toStartWith(
        "HTTP/1.1 404 Not Found\r\n",
      );
      expect(getWsError(500, "Internal error")).toStartWith(
        "HTTP/1.1 500 Internal Server Error\r\n",
      );
    });
  });
});
