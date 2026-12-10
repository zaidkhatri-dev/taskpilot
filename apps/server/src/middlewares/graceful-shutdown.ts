import { AppError } from "@/errors/app-error.js";
import { EmptyResponse } from "@repo/shared/contracts/response/common";
import type { NextFunction, Request, Response } from "express";

export const checkIsServerShuttingDown = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (res.locals.isShuttingDown) {
      throw new AppError("Server is shutting down", 503);
    }

    next();
  } catch (error) {
    next(error);
  }
};
