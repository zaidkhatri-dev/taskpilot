import { describe, expect, test } from "bun:test";
import type { Response } from "express";
import { DatabaseError } from "pg";
import { z } from "zod";
import { AppError } from "@/errors/app-error/app-error.js";
import { createMockContext } from "@/utils/test/middleware-test-utils.js";
import { globalErrorHandler } from "./global-error.js";

// ---------- helpers & fixtures ----------

const runHandler = (err: Error, resOverrides: Partial<Response> = {}) => {
  const { req, res, next } = createMockContext({}, resOverrides);
  globalErrorHandler(err, req, res, next);
  return { res, next };
};

const expectErrorResponse = (
  res: Response,
  statusCode: number,
  message: string,
) => {
  expect(res.status).toHaveBeenCalledWith(statusCode);
  expect(res.json).toHaveBeenCalledWith({
    success: false,
    message,
    data: null,
  });
};

// ---------- tests ----------

describe("globalErrorHandler", () => {
  test("delegates to next(err) when headers are already sent", () => {
    const err = new Error("late error");

    const { res, next } = runHandler(err, { headersSent: true });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("maps ZodError to 422 JSON response", () => {
    const parsed = z
      .object({ title: z.string().min(1, "Title is required") })
      .safeParse({ title: "" });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const { res } = runHandler(parsed.error);

    expectErrorResponse(res, 422, "Title is required");
  });

  test("unwraps DatabaseError from err.cause", () => {
    const dbErr = new DatabaseError("unique violation", 0, "error");
    dbErr.code = "23505";
    dbErr.constraint = "users_email_key";
    const wrapped = new Error("query failed", { cause: dbErr });

    const { res } = runHandler(wrapped);

    expectErrorResponse(res, 409, "An account with this email already exists.");
  });

  test("maps AppError using its statusCode and message", () => {
    const err = new AppError("Not found", 404);

    const { res } = runHandler(err);

    expectErrorResponse(res, 404, "Not found");
  });

  test("maps unknown errors to 500 generic response", () => {
    const err = new Error("unexpected");

    const { res } = runHandler(err);

    expectErrorResponse(res, 500, "Something went wrong");
  });
});
