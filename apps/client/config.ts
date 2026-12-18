import { z } from "zod";

// Public values only: everything here ships to the browser.
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
});

// Each variable must be written out so Next.js can inline it at build time.
const parsed = schema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid client env:\n${z.prettifyError(parsed.error)}`);
}

export const clientConfig = {
  ...parsed.data,
  API_PROXY_URL: "/api/v1",
  REDIRECT_DELAY_MS: 1500, // a UI constant, not environment config
};
