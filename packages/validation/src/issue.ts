import { z } from "zod";
import { descriptionSchema, idSchema, nameSchema200 } from "./shared.js";

export const createIssueSchema = z.object({
  workspaceId: idSchema.shape.id,
  sectionId: idSchema.shape.id,
  title: nameSchema200,
  description: descriptionSchema,
  assignedToId: idSchema.shape.id.optional(),
});

export const issueParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
  issueId: idSchema.shape.id,
});
