import { mock } from "bun:test";
import type { NextFunction, Request, Response } from "express";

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
