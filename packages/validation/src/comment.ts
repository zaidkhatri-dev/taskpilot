import { z } from "zod";
import { idSchema } from "./shared.js";

export const commentParamsSchema = z.object({
  commentId: idSchema.shape.id,
  workspaceId: idSchema.shape.id,
});

export const createCommentSchema = commentParamsSchema.extend({
  issueId: idSchema.shape.id,
  content: z.string("Invalid comment format").trim(),
});

export const updateCommentSchema = commentParamsSchema.extend({
  content: z.string("Invalid comment format").trim(),
});
