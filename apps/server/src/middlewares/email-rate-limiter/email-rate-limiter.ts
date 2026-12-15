import { getMagicLinkKey } from "@/utils/redis/redis.js";
import { getHValue } from "@modules/auth/repository.js";
import { serverConfig } from "@/config.js";
import { AppError } from "@/errors/app-error/app-error.js";
import type { NextFunction, Request, Response } from "express";

export const emailRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } = req.body;
    const LINK_KEY = getMagicLinkKey(email);

    const val = await getHValue(LINK_KEY);

    if (val && Object.keys(val).length > 0) {
      if (Number(val.count) >= serverConfig.RATE_LIMIT_PER_EMAIL) {
        throw new AppError(
          "You have requested too many emails, please try again later",
          429,
        );
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};
