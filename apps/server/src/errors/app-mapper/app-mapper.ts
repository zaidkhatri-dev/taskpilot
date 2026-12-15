import { AppError } from "@/errors/app-error/app-error.js";
import type { ErrorMapper } from "@app-types/error.js";

export const appErrorMapper = (err: AppError): ErrorMapper => {
  return {
    message: err.message,
    statusCode: err.statusCode,
  };
};
