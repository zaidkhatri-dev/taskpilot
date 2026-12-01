import { GetTypeFromSchema } from "@/types/validation.js";
import { Request, Response } from "express";
import {
  createSectionSchema,
  sectionParamsSchema,
  updateSectionSchema,
} from "@repo/validation/section";
import {
  CreateSectionResponse,
  DeleteSectionResponse,
  UpdateSectionResponse,
} from "@repo/contracts/response/section";
import {
  createSectionService,
  deleteSectionService,
  updateSectionService,
} from "./services.js";

export const createSectionController = async (
  req: Request,
  res: Response,
  next: Function,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const { title, boardId } = req.body as GetTypeFromSchema<
      typeof createSectionSchema
    >;
    const userId = req.session.userId!;

    const data = await createSectionService(
      boardId,
      title,
      userId,
      workspaceId,
    );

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
  next: Function,
) => {
  try {
    const { workspaceId, sectionId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const { title } = req.body as GetTypeFromSchema<typeof updateSectionSchema>;
    const userId = req.session.userId!;

    const data = await updateSectionService(
      sectionId,
      title,
      userId,
      workspaceId,
    );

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

export const deleteSectionController = async (
  req: Request,
  res: Response,
  next: Function,
) => {
  try {
    const { workspaceId, sectionId } = req.params as GetTypeFromSchema<
      typeof sectionParamsSchema
    >;
    const userId = req.session.userId!;

    await deleteSectionService(sectionId, userId, workspaceId);

    const response: DeleteSectionResponse = {
      success: true,
      message: "Section deleted successfully",
      data: null,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};
