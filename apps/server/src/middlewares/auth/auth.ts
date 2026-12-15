import { Request, Response, NextFunction } from "express";
import { AppError } from "@/errors/app-error/app-error.js";
import { Permission } from "@repo/shared/contracts/permissions/workspace";
import { checkPermission } from "@repo/shared/utility/workspace";
import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.session || !req.session.userId || !req.session.email) {
      throw new AppError("Unauthorized access", 401);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireOnboarding = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.session.isOnboarded) {
      throw new AppError("Please complete onboarding before proceeding", 403);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireGuest = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.session && (req.session.userId || req.session.email)) {
      throw new AppError("Unauthorized access", 401);
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const requireWorkspacePermission = (permission: Permission) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const workspaceId = req.params.workspaceId as string | undefined;
      const { userId } = req.session;

      if (!userId) {
        throw new AppError("Unauthorized access", 401);
      }

      if (!workspaceId) {
        throw new AppError("Workspace ID is required", 400);
      }

      const membership = await getUserWorkspaceMembershipFromIds(
        workspaceId,
        userId,
      );

      if (!membership)
        throw new AppError("You are not a member of this workspace", 403);
      if (!checkPermission(permission, membership.role)) {
        throw new AppError(
          "You don't have permission to perform this action",
          403,
        );
      }
      req.workspaceRole = membership.role;
      next();
    } catch (error) {
      next(error);
    }
  };
};
