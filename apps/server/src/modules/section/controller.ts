import { GetTypeFromSchema } from "@app-types/validation.js";
import { Request, Response, NextFunction } from "express";
import {
  createSectionSchema,
  moveSectionSchema,
  sectionParamsSchema,
  updateSectionSchema,
} from "@repo/validation/section";
import {
  CreateSectionResponse,
  MoveSectionResponse,
  UpdateSectionResponse,
} from "@repo/shared/contracts/response/section";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";
import {
  createSectionService,
  deleteSectionService,
  moveSectionService,
  updateSectionService,
} from "./services.js";

export const createSectionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const { title, boardId } = req.body as GetTypeFromSchema<
      typeof createSectionSchema
    >;

    const data = await createSectionService(boardId, title, workspaceId);

    const response: CreateSectionResponse = {
      success: true,
      message: "Section created successfully",
      data,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const updateSectionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, sectionId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const { title } = req.body as GetTypeFromSchema<typeof updateSectionSchema>;

    const data = await updateSectionService(sectionId, title, workspaceId);

    const response: UpdateSectionResponse = {
      success: true,
      message: "Section updated successfully",
      data,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const moveSectionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, sectionId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const { beforeSectionId, afterSectionId } = req.body as GetTypeFromSchema<
      typeof moveSectionSchema
    >;

    const data = await moveSectionService(
      sectionId,
      beforeSectionId,
      afterSectionId,
      workspaceId,
    );

    const response: MoveSectionResponse = {
      success: true,
      message: "Section moved successfully",
      data,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteSectionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, sectionId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;

    await deleteSectionService(sectionId, workspaceId);

    const response: EmptyResponse = {
      success: true,
      message: "Section deleted successfully",
      data: null,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};
