import { Router } from "express";
import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import {
  commentParamsSchema,
  addCommentSchema,
  updateCommentSchema,
} from "@repo/validation/comment";
import { requireWorkspacePermission } from "@/middlewares/auth/auth.js";
import {
  addCommentController,
  deleteCommentController,
  updateCommentController,
} from "./controller.js";

const router: Router = Router({ mergeParams: true });

router.post(
  "/",
  inputValidator({
    params: commentParamsSchema.pick({ workspaceId: true }),
    body: addCommentSchema.pick({ issueId: true, content: true }),
  }),
  requireWorkspacePermission("comment:create"),
  addCommentController,
);

router.patch(
  "/:commentId",
  inputValidator({
    params: commentParamsSchema,
    body: updateCommentSchema.pick({ content: true }),
  }),
  requireWorkspacePermission("comment:update"),
  updateCommentController,
);

router.delete(
  "/:commentId",
  inputValidator({
    params: commentParamsSchema,
  }),
  requireWorkspacePermission("comment:delete"),
  deleteCommentController,
);

export default router;
