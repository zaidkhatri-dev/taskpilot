import { z } from "zod";
import {
  dateSchema,
  descriptionSchema,
  idSchema,
  nameSchema200,
  nullableIdSchema,
} from "./shared.js";

export const createIssueSchema = z.object({
  workspaceId: idSchema.shape.id,
  sectionId: idSchema.shape.id,
  title: nameSchema200,
  description: descriptionSchema,
  deadline: dateSchema,
  assignedToId: nullableIdSchema,
});

export const issueParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
  issueId: idSchema.shape.id,
});
