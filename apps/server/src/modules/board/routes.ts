import { Router } from "express";
import {
  getBoardsController,
  createBoardController,
  updateBoardController,
  deleteBoardController,
  getBoardController,
} from "./controller.js";
import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import {
  boardParamsSchema,
  createBoardSchema,
  updateBoardSchema,
} from "@repo/validation/board";
import { requireWorkspacePermission } from "@/middlewares/auth/auth.js";

const router: Router = Router({ mergeParams: true });

router.get(
  "/",
  inputValidator({
    params: boardParamsSchema.pick({ workspaceId: true }),
  }),
  requireWorkspacePermission("board:view"),
  getBoardsController,
);

router.get(
  "/:boardId",
  inputValidator({
    params: boardParamsSchema,
  }),
  requireWorkspacePermission("board:view"),
  getBoardController,
);

router.post(
  "/",
  inputValidator({
    body: createBoardSchema.omit({ workspaceId: true }),
    params: boardParamsSchema.pick({ workspaceId: true }),
  }),
  requireWorkspacePermission("board:create"),
  createBoardController,
);

router.patch(
  "/:boardId",
  inputValidator({
    params: boardParamsSchema,
    body: updateBoardSchema.pick({ name: true, description: true }),
  }),
  requireWorkspacePermission("board:update"),
  updateBoardController,
);

router.delete(
  "/:boardId",
  inputValidator({ params: boardParamsSchema }),
  requireWorkspacePermission("board:delete"),
  deleteBoardController,
);

export default router;
