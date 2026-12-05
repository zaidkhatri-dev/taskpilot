import { Request, Response, NextFunction } from "express";
import { GetTypeFromSchema } from "@/types/validation.js";
import { issueParamsSchema, createIssueSchema } from "@repo/validation/issue";
import { createIssueService } from "./services.js";
import type { CreateIssueResponse } from "@repo/contracts/response/issue";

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
      data: data,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};
