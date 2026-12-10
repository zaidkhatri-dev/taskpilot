import { z } from "zod";
import {
  deadlineSchema,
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
  deadline: deadlineSchema,
  assignedToId: nullableIdSchema,
});

export const issueParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
  issueId: idSchema.shape.id,
});

const assignVariant = z.object({
  action: z.literal("assign", { message: "Invalid action" }),
  assignToId: idSchema.shape.id,
});

const unassignVariant = z.object({
  action: z.literal("unassign", { message: "Invalid action" }),
  assignToId: z.null().default(null),
});

// Body only (used by the route)
export const assignIssueBodySchema = z.discriminatedUnion("action", [
  assignVariant,
  unassignVariant,
]);

// Params + body (used by the client)
export const assignIssueSchema = z.discriminatedUnion("action", [
  assignVariant.extend(issueParamsSchema.shape),
  unassignVariant.extend(issueParamsSchema.shape),
]);

export const updateIssueSchema = issueParamsSchema.extend({
  title: nameSchema200.optional(),
  description: descriptionSchema.optional(),
  deadline: deadlineSchema.optional(),
});

export const moveIssueBodySchema = z
  .object({
    sectionId: idSchema.shape.id,
    beforeIssueId: idSchema.shape.id.nullable(),
    afterIssueId: idSchema.shape.id.nullable(),
  })
  .refine((data) => data.beforeIssueId || data.afterIssueId, {
    message: "At least one of beforeIssueId or afterIssueId must be provided",
    path: ["beforeIssueId", "afterIssueId"],
  });

export const moveIssueSchema = issueParamsSchema.extend(
  moveIssueBodySchema.shape,
);
