import { z } from "zod";
import { idSchema } from "./shared.js";

export const activeUsersPathSchema = z.object({
  workspaceId: idSchema.shape.id,
  boardId: idSchema.shape.id,
});
