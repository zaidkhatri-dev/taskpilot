import { Request, Response, NextFunction } from "express";
import { GetTypeFromSchema } from "@/types/validation.js";
import { issueParamsSchema, createIssueSchema } from "@repo/validation/issue";
import { createIssueService } from "./services.js";

export const createIssueController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params as GetTypeFromSchema<
      typeof issueParamsSchema
    >;

    const { sectionId, title, description, assignedToId } =
      req.body as GetTypeFromSchema<typeof createIssueSchema>;

    const role = req.workspaceRole;

    if (!role) {
      throw new Error("Workspace role not found");
    }

    await createIssueService({
      workspaceId,
      sectionId,
      title,
      description,
      assignedToId,
      createdBy: req.session.userId!,
      role,
    });
  } catch (error) {
    next(error);
  }
};
