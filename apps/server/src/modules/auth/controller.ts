import { NextFunction, Request, Response } from "express";
import type { GetTypeFromSchema } from "@app-types/validation.js";
import {
  generateMagicLinkSchema,
  verifyMagicLinkSchema,
} from "@repo/validation/auth";
import {
  generateMagicLinkService,
  verifyMagicLinkService,
  generateWSTokenService,
} from "./services.js";
import type {
  SessionResponse,
  GetWSTokenResponse,
} from "@repo/shared/contracts/response/auth";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";
import { regenerateSession, saveSession } from "@/utils/session/session.js";
import { sessionCookieOptions } from "@/middlewares/session/session.js";

export const generateMagicLinkController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } = req.body as GetTypeFromSchema<
      typeof generateMagicLinkSchema
    >;

    await generateMagicLinkService(email);

    const response: EmptyResponse = {
      success: true,
      message: "If this email exists then a sign in link has been sent on it",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const verifyMagicLinkController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { token } = req.body as GetTypeFromSchema<
      typeof verifyMagicLinkSchema
    >;

    const sessionData = await verifyMagicLinkService(token);

    await regenerateSession(req);

    req.session.userId = sessionData.userId;
    req.session.email = sessionData.email;
    req.session.isOnboarded = sessionData.isOnboarded;

    await saveSession(req);

    const response: SessionResponse = {
      success: true,
      message: "Securely Signed In!",
      data: {
        isOnboarded: sessionData.isOnboarded,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const sessionController = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { isOnboarded } = req.session;

    const response: SessionResponse = {
      success: true,
      message: "Session retrieved successfully",
      data: {
        isOnboarded: !!isOnboarded,
      },
    };
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const logoutController = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  req.session.destroy((err) => {
    if (err) return next(err);

    res.clearCookie("connect.sid", {
      ...sessionCookieOptions,
    });

    const response: EmptyResponse = {
      success: true,
      message: "You have been logged out successfully",
      data: null,
    };
    res.status(200).json(response);
  });
};

export const generateWSTokenController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.session.userId;
    if (!userId) {
      throw new Error("User not found");
    }
    const token = await generateWSTokenService(userId);
    const response: GetWSTokenResponse = {
      success: true,
      message: "WebSocket token generated successfully",
      data: {
        token,
      },
    };
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};
