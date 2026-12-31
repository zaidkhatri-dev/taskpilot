export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function parseClientApiResponse<
  T extends { success: boolean; message: string },
>(response: Response): Promise<T> {
  const result = (await response.json()) as T;

  if (!response.ok || !result.success) {
    throw new ApiError(result.message || "Request failed", response.status);
  }

  return result;
}

export function handleServerNetworkError(
  error: unknown,
  values?: Record<string, unknown>,
) {
  console.error(error);
  return {
    success: false,
    message: "Network error, please try again later.",
    errors: null,
    data: null,
    path: null,
    values: values ?? null,
  };
}
