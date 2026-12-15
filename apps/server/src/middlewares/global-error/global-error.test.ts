import { describe, expect, test } from "bun:test";
import { DatabaseError } from "pg";
import { z } from "zod";
import { AppError } from "@/errors/app-error/app-error.js";
import {
  createMockNext,
  createMockReq,
  createMockRes,
} from "@/middlewares/test-utils.js";
import { globalErrorHandler } from "./global-error.js";

describe("globalErrorHandler", () => {
  test("delegates to next(err) when headers are already sent", () => {
    const err = new Error("late error");
    const req = createMockReq();
    const res = createMockRes({ headersSent: true });
    const next = createMockNext();

    globalErrorHandler(err, req, res, next);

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

    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    globalErrorHandler(parsed.error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Title is required",
      data: null,
    });
  });

  test("unwraps DatabaseError from err.cause", () => {
    const dbErr = new DatabaseError("unique violation", 0, "error");
    dbErr.code = "23505";
    dbErr.constraint = "users_email_key";
    const wrapped = new Error("query failed", { cause: dbErr });

    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    globalErrorHandler(wrapped, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "An account with this email already exists.",
      data: null,
    });
  });

  test("maps AppError using its statusCode and message", () => {
    const err = new AppError("Not found", 404);
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    globalErrorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Not found",
      data: null,
    });
  });

  test("maps unknown errors to 500 generic response", () => {
    const err = new Error("unexpected");
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    globalErrorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Something went wrong",
      data: null,
    });
  });
});
