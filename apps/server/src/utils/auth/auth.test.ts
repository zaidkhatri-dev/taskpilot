import { describe, expect, test } from "bun:test";
import { serverConfig } from "@/config.js";
import { generateMagicLink, getLinkEmailBody } from "./auth.js";

describe("auth utils", () => {
  const link = generateMagicLink("abc123");
  test("should append token query parameter to base URL", () => {
    expect(link).toBe(
      `${serverConfig.EMAIL_VERIFICATION_CLIENT_BASE_URL}?token=abc123`,
    );
  });

  test("should include email, magic link, app name, and expiry minutes in email body", () => {
    const email = "user@example.com";
    const expiryMinutes = Math.floor(serverConfig.AUTH_TOKEN_EXPIRY_TIME / 60);

    const html = getLinkEmailBody(email, link);

    expect(html).toContain(email);
    expect(html).toContain(link);
    expect(html).toContain(serverConfig.APP_NAME);
    expect(html).toContain(`${expiryMinutes} minutes`);
  });
});
