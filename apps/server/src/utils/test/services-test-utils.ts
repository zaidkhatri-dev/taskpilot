import { expect, mock } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import { serverConfig } from "@/config.js";

export type AnyMock = ReturnType<typeof mock>;

/** Single cast point so fixtures don't need to match repository return types exactly. */
export const resolves = (fn: AnyMock, value: unknown) =>
  fn.mockResolvedValue(value as never);

export const resetMocks = (...mocks: AnyMock[]) => {
  mocks.forEach((m) => m.mockReset());
};

export const getError = async (
  fn: () => Promise<unknown>,
): Promise<AppError> => {
  try {
    await fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AppError);
    return e as AppError;
  }
  throw new Error("Expected function to throw, but it resolved");
};

export const expectAppError = async (
  fn: () => Promise<unknown>,
  statusCode: number,
  message: string,
): Promise<AppError> => {
  const err = await getError(fn);
  expect(err.statusCode).toBe(statusCode);
  expect(err.message).toBe(message);
  return err;
};

export const createMockEmailQueue = () => {
  const mockEmailAdd = mock();
  const mockGetEmailQueue = mock(() => ({ add: mockEmailAdd }));

  const reset = () => {
    mockEmailAdd.mockReset();
    mockGetEmailQueue.mockClear();
  };

  return { mockEmailAdd, mockGetEmailQueue, reset };
};

export const expectEmailQueued = (
  mockGetEmailQueue: AnyMock,
  mockEmailAdd: AnyMock,
  expected: { to: string; subject: string },
) => {
  expect(mockGetEmailQueue).toHaveBeenCalledWith({
    redisUrl: serverConfig.REDIS_URL,
    maxRetries: serverConfig.EMAIL_WORKER_MAX_RETRY,
    attemptDelay: serverConfig.EMAIL_WORKER_ATTEMPT_DELAY,
  });
  expect(mockEmailAdd).toHaveBeenCalledWith(
    "send-email",
    expect.objectContaining({
      from: serverConfig.SENDER_EMAIL,
      to: expected.to,
      subject: expected.subject,
      html: expect.any(String),
    }),
  );
};
