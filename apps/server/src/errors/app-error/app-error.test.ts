import { describe, expect, test } from "bun:test";
import { AppError } from "./app-error.js";

describe("AppError", () => {
  test("sets message, statusCode, and 'fail' status for 4xx codes", () => {
    const err = new AppError("Bad request", 400);

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
    expect(err.message).toBe("Bad request");
    expect(err.statusCode).toBe(400);
    expect(err.status).toBe("fail");
    expect(err.stack).toBeDefined();
  });

  test("sets 'error' status for non-4xx codes", () => {
    const err = new AppError("Internal failure", 500);

    expect(err.statusCode).toBe(500);
    expect(err.status).toBe("error");
  });
});
