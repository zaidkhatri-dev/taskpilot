import { describe, expect, test } from "bun:test";
import { z, ZodError } from "zod";
import {
  createMockContext,
  expectNextCalled,
} from "@/utils/test/middleware-test-utils.js";
import { inputValidator } from "./input-validator.js";

describe("inputValidator", () => {
  test("parses params, query, and body and calls next()", () => {
    const middleware = inputValidator({
      params: z.object({ id: z.string().min(1) }),
      query: z.object({ page: z.coerce.number().int().positive() }),
      body: z.object({ name: z.string().trim() }),
    });
    const { req, res, next } = createMockContext({
      params: { id: "ws-1" },
      query: { page: "2" } as never,
      body: { name: "  TaskPilot  " },
    });

    middleware(req, res, next);

    expect(req.params).toEqual({ id: "ws-1" });
    expect(req.query).toEqual({ page: 2 } as never);
    expect(req.body).toEqual({ name: "TaskPilot" });
    expectNextCalled(next);
  });

  test("forwards ZodError to next() when validation fails", () => {
    const middleware = inputValidator({
      body: z.object({ email: z.email() }),
    });
    const { req, res, next } = createMockContext({
      body: { email: "invalid" },
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(ZodError);
  });
});
