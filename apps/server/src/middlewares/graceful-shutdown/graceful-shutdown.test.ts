import { describe, test } from "bun:test";
import {
  createMockContext,
  expectNextAppError,
  expectNextCalled,
} from "@/utils/test/middleware-test-utils.js";
import { checkIsServerShuttingDown } from "./graceful-shutdown.js";

describe("checkIsServerShuttingDown", () => {
  test("calls next() when server is not shutting down", () => {
    const { req, res, next } = createMockContext(
      {},
      { locals: { isShuttingDown: false } },
    );

    checkIsServerShuttingDown(req, res, next);

    expectNextCalled(next);
  });

  test("forwards 503 AppError to next() when server is shutting down", () => {
    const { req, res, next } = createMockContext(
      {},
      { locals: { isShuttingDown: true } },
    );

    checkIsServerShuttingDown(req, res, next);

    expectNextAppError(next, 503, "Server is shutting down");
  });
});
