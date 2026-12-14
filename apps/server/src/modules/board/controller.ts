import { NextFunction, Request, Response } from "express";
import {
  GetBoardsResponse,
  CreateBoardResponse,
  UpdateBoardResponse,
  GetBoardResponse,
} from "@repo/shared/contracts/response/board";
import { EmptyResponse } from "@repo/shared/contracts/response/common";
import {
  createBoardSchema,
  updateBoardSchema,
  boardParamsSchema,
} from "@repo/validation/board";
import {
  getBoardsService,
  createBoardService,
  updateBoardService,
  deleteBoardService,
  getBoardService,
} from "./services.js";
import { GetTypeFromSchema } from "@app-types/validation.js";

export const getBoardsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof boardParamsSchema
    >;

    const data = await getBoardsService(workspaceId);

    const response: GetBoardsResponse = {
      success: true,
      message: "Boards fetched successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getBoardController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, boardId } = req.params as GetTypeFromSchema<
      typeof boardParamsSchema
    >;

    const data = await getBoardService(boardId, workspaceId);

    const response: GetBoardResponse = {
      success: true,
      message: "Board fetched successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateBoardController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId, boardId } = req.params as GetTypeFromSchema<
      typeof boardParamsSchema
    >;
    const { name, description } = req.body as GetTypeFromSchema<
      typeof updateBoardSchema
    >;

    const data = await updateBoardService(boardId, workspaceId, {
      name,
      description,
    });

    const response: UpdateBoardResponse = {
      success: true,
      message: "Board updated successfully",
      data,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteBoardController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { boardId, workspaceId } = req.params as GetTypeFromSchema<
      typeof boardParamsSchema
    >;

    await deleteBoardService(boardId, workspaceId);

    const response: EmptyResponse = {
      success: true,
      message: "Board deleted successfully",
      data: null,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const createBoardController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, description } = req.body as GetTypeFromSchema<
      typeof createBoardSchema
    >;
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof boardParamsSchema
    >;

    const data = await createBoardService(workspaceId, name, description);

    const response: CreateBoardResponse = {
      success: true,
      message: "Board created successfully",
      data,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};
