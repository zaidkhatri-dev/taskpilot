import { AppError } from "@/errors/app-error/app-error.js";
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
