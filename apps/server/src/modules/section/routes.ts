import { Router } from "express";
import {
  createSectionController,
  updateSectionController,
  deleteSectionController,
} from "./controller.js";
import { inputValidator } from "@/middlewares/input-validator.js";
import {
  createSectionSchema,
  sectionParamsSchema,
  updateSectionSchema,
} from "@repo/validation/section";

const router: Router = Router({ mergeParams: true });

router.post(
  "/",
  inputValidator({
    body: createSectionSchema.omit({ workspaceId: true }),
    params: sectionParamsSchema.pick({ workspaceId: true }),
  }),
  createSectionController,
);

router.patch(
  "/:sectionId",
  inputValidator({
    params: sectionParamsSchema,
    body: updateSectionSchema.pick({ title: true }),
  }),
  updateSectionController,
);

router.delete(
  "/:sectionId",
  inputValidator({ params: sectionParamsSchema }),
  deleteSectionController,
);

export default router;
