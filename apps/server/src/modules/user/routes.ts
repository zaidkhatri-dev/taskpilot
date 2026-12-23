import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import {
  onboardingSchema,
  updateMeSchema,
  checkUsernameAvailabilitySchema,
} from "@repo/validation/user";
import { Router } from "express";
import {
  getMeController,
  onboardingController,
  updateMeController,
  getWorkspaceInvitationsController,
  checkUsernameAvailabilityController,
} from "./controller.js";
import { requireOnboarding } from "@/middlewares/auth/auth.js";

const router: Router = Router();

router.post(
  "/onboarding",
  inputValidator({
    body: onboardingSchema,
  }),
  onboardingController,
);

router.get(
  "/username/check",
  inputValidator({
    query: checkUsernameAvailabilitySchema,
  }),
  checkUsernameAvailabilityController,
);

router.use(requireOnboarding);

router.get("/me", getMeController);

router.patch(
  "/me",
  inputValidator({ body: updateMeSchema }),
  updateMeController,
);

router.get("/me/invitations", getWorkspaceInvitationsController);

export default router;
