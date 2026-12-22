import { z } from "zod";

const schema = z.object({
  NEXT_API_URL: z.url(),
});

const parsed = schema.safeParse({
  NEXT_API_URL: process.env.NEXT_API_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid server env:\n${z.prettifyError(parsed.error)}`);
}

export const serverConfig = parsed.data;
