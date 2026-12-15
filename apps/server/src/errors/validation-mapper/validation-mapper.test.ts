import { describe, expect, test } from "bun:test";
import { z, ZodError } from "zod";
import { validationErrorMapper } from "./validation-mapper.js";

describe("validationErrorMapper", () => {
  test("maps ZodError to 422 with the first issue message", () => {
    const schema = z.object({
      email: z.email("Invalid email address"),
      name: z.string().min(1, "Name is required"),
    });

    const parsed = schema.safeParse({ email: "not-an-email", name: "" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(validationErrorMapper(parsed.error)).toEqual({
        message: "Invalid email address",
        statusCode: 422,
      });
    }
  });

  test("falls back to default message when ZodError has no issues", () => {
    const emptyZodError = new ZodError([]);
    expect(validationErrorMapper(emptyZodError)).toEqual({
      message: "The provided input is invalid",
      statusCode: 422,
    });
  });
});
