import { z } from "zod";
import { idSchema, tokenSchema } from "./shared.js";

export const activeUsersPathSchema = z.object({
  workspaceId: idSchema.shape.id,
  boardId: idSchema.shape.id,
  token: tokenSchema,
});
