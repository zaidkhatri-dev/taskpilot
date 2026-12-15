import { describe, expect, test } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import { appErrorMapper } from "./app-mapper.js";

describe("appErrorMapper", () => {
  test("maps AppError message and statusCode", () => {
    const err = new AppError("Workspace not found", 404);
    expect(appErrorMapper(err)).toEqual({
      message: "Workspace not found",
      statusCode: 404,
    });
  });

  test("preserves custom 4xx/5xx status codes", () => {
    const err = new AppError("Forbidden action", 403);
    expect(appErrorMapper(err)).toEqual({
      message: "Forbidden action",
      statusCode: 403,
    });
  });
});
