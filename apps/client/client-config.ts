import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_WS_URL: z.url(),
});

const parsed = schema.safeParse({
  NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid client env:\n${z.prettifyError(parsed.error)}`);
}

export const clientConfig = {
  API_PROXY_URL: "/api/v1",
  WS_URL: parsed.data.NEXT_PUBLIC_WS_URL,
  WS_INITIAL_RECONNECT_DELAY_MS: 1000,
  WS_MAX_RECONNECT_DELAY_MS: 15000,
  WS_MAX_VISIBLE_AVATARS: 3,
};
