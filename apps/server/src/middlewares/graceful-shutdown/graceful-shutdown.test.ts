import { describe, expect, test } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import {
  createMockNext,
  createMockReq,
  createMockRes,
} from "@/middlewares/test-utils.js";
import { checkIsServerShuttingDown } from "./graceful-shutdown.js";

describe("checkIsServerShuttingDown", () => {
  test("calls next() when server is not shutting down", () => {
    const req = createMockReq();
    const res = createMockRes({ locals: { isShuttingDown: false } });
    const next = createMockNext();

    checkIsServerShuttingDown(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("forwards 503 AppError to next() when server is shutting down", () => {
    const req = createMockReq();
    const res = createMockRes({ locals: { isShuttingDown: true } });
    const next = createMockNext();

    checkIsServerShuttingDown(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).statusCode).toBe(503);
    expect((err as AppError).message).toBe("Server is shutting down");
  });
});
