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

export const moveSectionBodySchema = z
  .object({
    beforeSectionId: idSchema.shape.id.nullable(),
    afterSectionId: idSchema.shape.id.nullable(),
  })
  .refine((data) => data.beforeSectionId || data.afterSectionId, {
    message:
      "At least one of beforeSectionId or afterSectionId must be provided",
    path: ["beforeSectionId", "afterSectionId"],
  });

export const moveSectionSchema = sectionParamsSchema.extend(
  moveSectionBodySchema.shape,
);
