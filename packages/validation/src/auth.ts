import z from "zod";
import { emailSchema, tokenSchema } from "./shared.js";

export const generateMagicLinkSchema = z.object({
  email: emailSchema,
});

export const verifyMagicLinkSchema = z.object({
  token: tokenSchema,
});
