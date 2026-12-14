import type { NextFunction, Request, Response } from "express";
import type { GetTypeFromSchema } from "@app-types/validation.js";
import {
  commentParamsSchema,
  addCommentSchema,
  updateCommentSchema,
} from "@repo/validation/comment";
import type {
  addCommentResponse,
  UpdateCommentResponse,
} from "@repo/shared/contracts/response/comment";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";
import { AppError } from "@/errors/app-error.js";
import {
  addCommentService,
  deleteCommentService,
  updateCommentService,
} from "./services.js";

export const addCommentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof commentParamsSchema
    >;
    const { issueId, content } = req.body as GetTypeFromSchema<
      typeof addCommentSchema
    >;
    const commentedById = req.session.userId;

    if (!commentedById) {
      throw new Error("Unauthorized access");
    }

    const data = await addCommentService(
      issueId,
      content,
      commentedById,
      workspaceId,
    );

    const response: addCommentResponse = {
      success: true,
      message: "Comment added successfully",
      data,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateCommentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, commentId } = req.params as GetTypeFromSchema<
      typeof commentParamsSchema
    >;
    const { content } = req.body as GetTypeFromSchema<
      typeof updateCommentSchema
    >;
    const { userId } = req.session;

    if (!userId) {
      throw new Error("Unauthorized access");
    }

    const data = await updateCommentService(
      commentId,
      content,
      userId,
      workspaceId,
    );

    const response: UpdateCommentResponse = {
      success: true,
      message: "Comment updated successfully",
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteCommentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, commentId } = req.params as GetTypeFromSchema<
      typeof commentParamsSchema
    >;
    const { userId } = req.session;

    if (!userId) {
      throw new AppError("Unauthorized access", 401);
    }

    const userWorkspaceRole = req.workspaceRole;

    if (!userWorkspaceRole) {
      throw new AppError("Workspace role not found", 403);
    }

    await deleteCommentService(
      commentId,
      userId,
      userWorkspaceRole,
      workspaceId,
    );

    const response: EmptyResponse = {
      success: true,
      message: "Comment deleted successfully",
      data: null,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};
