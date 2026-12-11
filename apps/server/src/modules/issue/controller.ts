import { Request, Response, NextFunction } from "express";
import { GetTypeFromSchema } from "@/types/validation.js";
import {
  issueParamsSchema,
  createIssueSchema,
  assignIssueBodySchema,
  updateIssueSchema,
  moveIssueBodySchema,
  getIssueCommentsSchema,
} from "@repo/validation/issue";
import {
  createIssueService,
  getIssueService,
  assignIssueService,
  updateIssueService,
  moveIssueService,
  deleteIssueService,
  getIssueCommentsService,
} from "./services.js";
import type {
  CreateIssueResponse,
  GetIssueResponse,
  AssignIssueResponse,
  UpdateIssueResponse,
  GetIssueCommentsResponse,
  MoveIssueResponse,
} from "@repo/shared/contracts/response/issue";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export const createIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const { sectionId, title, description, assignedToId, deadline } =
      req.body as GetTypeFromSchema<typeof createIssueSchema>;

    const createdById = req.session.userId;

    if (!createdById) {
      throw new Error("Unauthorized access");
    }

    const data = await createIssueService({
      workspaceId,
      sectionId,
      title,
      deadline,
      description,
      assignedToId,
      createdById,
    });

    const response: CreateIssueResponse = {
      success: true,
      message: "Issue created successfully",
      data,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const getIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const data = await getIssueService(issueId, workspaceId);

    const response: GetIssueResponse = {
      success: true,
      message: "Issue fetched successfully",
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const assignIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const { action, assignToId } = req.body as GetTypeFromSchema<
      typeof assignIssueBodySchema
    >;

    const userId = req.session.userId;

    if (!userId) {
      throw new Error("Unauthorized access");
    }

    const userWorkspaceRole = req.workspaceRole;

    if (!userWorkspaceRole) {
      throw new Error("Workspace role not found");
    }

    const data = await assignIssueService(
      issueId,
      workspaceId,
      assignToId,
      userId,
      userWorkspaceRole,
    );

    const response: AssignIssueResponse = {
      success: true,
      message: `Issue ${action === "assign" ? "assigned" : "unassigned"} successfully`,
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const updateIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const { title, description, deadline } = req.body as GetTypeFromSchema<
      typeof updateIssueSchema
    >;

    const userId = req.session.userId;

    if (!userId) {
      throw new Error("Unauthorized access");
    }

    const role = req.workspaceRole;
    if (!role) {
      throw new Error("Workspace role not found");
    }

    const data = await updateIssueService(
      issueId,
      workspaceId,
      userId,
      role,
      title,
      description,
      deadline,
    );

    const response: UpdateIssueResponse = {
      success: true,
      message: "Issue updated successfully",
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const moveIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;
    const { sectionId, beforeIssueId, afterIssueId } =
      req.body as GetTypeFromSchema<typeof moveIssueBodySchema>;

    const userId = req.session.userId;

    if (!userId) {
      throw new Error("Unauthorized access");
    }

    const role = req.workspaceRole;
    if (!role) {
      throw new Error("Workspace role not found");
    }

    const data = await moveIssueService(
      issueId,
      workspaceId,
      userId,
      role,
      sectionId,
      beforeIssueId,
      afterIssueId,
    );

    const response: MoveIssueResponse = {
      success: true,
      message: "Issue moved successfully",
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const getIssueCommentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const { cursor, limit } = req.query as unknown as GetTypeFromSchema<
      typeof getIssueCommentsSchema
    >;

    const data = await getIssueCommentsService(
      limit,
      issueId,
      workspaceId,
      cursor,
    );

    const response: GetIssueCommentsResponse = {
      success: true,
      message: "Issue comments retrieved successfully",
      data,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, issueId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const userId = req.session.userId;

    if (!userId) {
      throw new Error("Unauthorized access");
    }

    const role = req.workspaceRole;
    if (!role) {
      throw new Error("Workspace role not found");
    }

    await deleteIssueService(issueId, workspaceId, userId, role);

    const response: EmptyResponse = {
      success: true,
      message: "Issue deleted successfully",
      data: null,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};
