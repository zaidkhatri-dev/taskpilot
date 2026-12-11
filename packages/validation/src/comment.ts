import { z } from "zod";
import { idSchema, contentSchema } from "./shared.js";

export const commentParamsSchema = z.object({
  commentId: idSchema.shape.id,
  workspaceId: idSchema.shape.id,
});

export const addCommentSchema = commentParamsSchema.extend({
  issueId: idSchema.shape.id,
  content: contentSchema,
});

export const updateCommentSchema = commentParamsSchema.extend({
  content: contentSchema,
});
