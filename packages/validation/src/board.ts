import { z } from "zod";
import { nameSchema100, idSchema, descriptionSchema } from "./shared.js";

export const createBoardSchema = z.object({
  workspaceId: idSchema.shape.id,
  name: nameSchema100,
  description: descriptionSchema,
});

export const boardParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
  boardId: idSchema.shape.id,
});

export const updateBoardSchema = boardParamsSchema.extend({
  name: nameSchema100.optional(),
  description: descriptionSchema.optional(),
});

export const deleteBoardSchema = boardParamsSchema;
