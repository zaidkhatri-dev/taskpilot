import { z } from "zod";
import { idSchema, nameSchema200 } from "./shared.js";

export const createSectionSchema = z.object({
  workspaceId: idSchema.shape.id,
  boardId: idSchema.shape.id,
  title: nameSchema200,
});

export const sectionParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
  sectionId: idSchema.shape.id,
});

export const updateSectionSchema = sectionParamsSchema.extend({
  title: nameSchema200,
});
