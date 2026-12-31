import { NextFunction, Request, Response } from "express";
import {
  createWorkspaceService,
  getMyWorkspacesService,
  updateWorkspaceService,
  leaveWorkspaceService,
  getWorkspaceUsersService,
  workspaceInvitationService,
  deleteWorkspaceService,
  inviteUserService,
  removeUserFromWorkspaceService,
  changeUserRoleService,
  transferOwnershipService,
  getWorkspaceAllUsersService,
} from "./services.js";
import type {
  GetMyWorkspacesResponse,
  CreateWorkspaceResponse,
  UpdateWorkspaceResponse,
  GetWorkspaceUsersResponse,
  GetWorkspaceAllUsersResponse,
} from "@repo/shared/contracts/response/workspace";
import { GetTypeFromSchema } from "@app-types/validation.js";
import {
  workspaceParamsSchema,
  updateWorkspaceSchema,
  createWorkspaceSchema,
  inviteUserSchema,
  getWorkspaceUsersSchema,
  workspaceInvitationSchema,
  removeUserFromWorkspaceSchema,
  changeUserRoleSchema,
  transferOwnershipSchema,
  getWorkspaceAllUsersSchema,
} from "@repo/validation/workspace";
import { EmptyResponse } from "@repo/shared/contracts/response/common";

export const getMyWorkspacesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.session;

    if (!userId) {
      throw new Error("User not found");
    }

    const data = await getMyWorkspacesService(userId);

    const response: GetMyWorkspacesResponse = {
      success: true,
      message: "Workspaces fetched successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const createWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.session;

    if (!userId) {
      throw new Error("User not found");
    }

    const { name } = req.body as GetTypeFromSchema<
      typeof createWorkspaceSchema
    >;

    const data = await createWorkspaceService(userId, name);

    const response: CreateWorkspaceResponse = {
      success: true,
      message: "Workspace created successfully",
      data,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { name } = req.body as GetTypeFromSchema<
      typeof updateWorkspaceSchema
    >;

    const data = await updateWorkspaceService(workspaceId, name);

    const response: UpdateWorkspaceResponse = {
      success: true,
      message: "Workspace updated successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const leaveWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { userId } = req.session;

    if (!userId) {
      throw new Error("User not found");
    }

    await leaveWorkspaceService(userId, workspaceId);

    const response: EmptyResponse = {
      success: true,
      message: "Workspace left successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const removeUserFromWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { userId } = req.body as GetTypeFromSchema<
      typeof removeUserFromWorkspaceSchema
    >;
    const role = req.workspaceRole;
    if (!role) {
      throw new Error("Workspace role not found");
    }

    await removeUserFromWorkspaceService(role, workspaceId, userId);

    const response: EmptyResponse = {
      success: true,
      message: "User removed from workspace successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceUsersController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { status, page, limit, name } =
      req.query as unknown as GetTypeFromSchema<typeof getWorkspaceUsersSchema>;
    const role = req.workspaceRole;
    if (!role) {
      throw new Error("Workspace role not found");
    }

    const data = await getWorkspaceUsersService(role, workspaceId, {
      status,
      page,
      limit,
      name,
    });

    const response: GetWorkspaceUsersResponse = {
      success: true,
      message: "Workspace users fetched successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceAllUsersController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { name } = req.query as unknown as GetTypeFromSchema<
      typeof getWorkspaceAllUsersSchema
    >;

    const data = await getWorkspaceAllUsersService(workspaceId, name);

    const response: GetWorkspaceAllUsersResponse = {
      success: true,
      message: "All workspace users fetched successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const workspaceInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { accepted } = req.body as GetTypeFromSchema<
      typeof workspaceInvitationSchema
    >;
    const userId = req.session.userId!;

    await workspaceInvitationService(userId, workspaceId, accepted);

    const response: EmptyResponse = {
      success: true,
      message: `Workspace invitation ${accepted ? "accepted" : "rejected"} successfully`,
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;

    await deleteWorkspaceService(workspaceId);

    const response: EmptyResponse = {
      success: true,
      message: "Workspace deleted successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const inviteUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const userRole = req.workspaceRole;
    if (!userRole) {
      throw new Error("Workspace role not found");
    }
    const userId = req.session.userId!;
    const { email, role } = req.body as GetTypeFromSchema<
      typeof inviteUserSchema
    >;

    await inviteUserService(userRole, userId, workspaceId, email, role);

    const response: EmptyResponse = {
      success: true,
      message: "User invited to workspace successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const changeUserRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { userId, role } = req.body as GetTypeFromSchema<
      typeof changeUserRoleSchema
    >;

    const { roleChangeType } = await changeUserRoleService(
      workspaceId,
      userId,
      role,
    );

    const response: EmptyResponse = {
      success: true,
      message: `User ${roleChangeType} successfully`,
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const transferOwnershipController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof workspaceParamsSchema
    >;
    const { userId } = req.body as GetTypeFromSchema<
      typeof transferOwnershipSchema
    >;
    const currentUserId = req.session.userId!;

    await transferOwnershipService(currentUserId, workspaceId, userId);

    const response: EmptyResponse = {
      success: true,
      message: "Workspace ownership transferred successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};
