import { expect, mock } from "bun:test";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "@/errors/app-error/app-error.js";

export const createMockReq = (overrides: Partial<Request> = {}): Request =>
  ({
    params: {},
    query: {},
    body: {},
    headers: {},
    session: {} as Request["session"],
    ...overrides,
  }) as Request;

export const createMockRes = (overrides: Partial<Response> = {}): Response => {
  const res = {
    headersSent: false,
    locals: {},
    status: mock(() => res),
    json: mock(() => res),
    send: mock(() => res),
    end: mock(() => res),
    ...overrides,
  } as unknown as Response;

  return res;
};

export const createMockNext = () =>
  mock((_err?: unknown) => {}) as unknown as NextFunction &
    ReturnType<typeof mock>;

export type MockNext = ReturnType<typeof createMockNext>;

export const createMockContext = (
  reqOverrides: Partial<Request> = {},
  resOverrides: Partial<Response> = {},
): { req: Request; res: Response; next: MockNext } => ({
  req: createMockReq(reqOverrides),
  res: createMockRes(resOverrides),
  next: createMockNext(),
});

export const expectNextCalled = (next: MockNext) => {
  expect(next).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledWith();
};

export const expectNextAppError = (
  next: MockNext,
  statusCode?: number,
  message?: string,
): AppError => {
  expect(next).toHaveBeenCalledTimes(1);
  const err = next.mock.calls[0]?.[0] as AppError;
  expect(err).toBeInstanceOf(AppError);
  if (statusCode !== undefined) {
    expect(err.statusCode).toBe(statusCode);
  }
  if (message !== undefined) {
    expect(err.message).toBe(message);
  }
  return err;
};
