import { describe, expect, test } from "bun:test";
import { serverConfig } from "@/config.js";
import { generateMagicLink, getLinkEmailBody } from "./auth.js";

describe("auth utils", () => {
  test("generateMagicLink appends token query parameter to base URL", () => {
    const link = generateMagicLink("abc123");
    expect(link).toBe(
      `${serverConfig.EMAIL_VERIFICATION_BASE_URL}?token=abc123`,
    );
  });

  test("getLinkEmailBody includes email, magic link, app name, and expiry minutes", () => {
    const email = "user@example.com";
    const link = "https://example.com/verify?token=abc123";
    const expiryMinutes = Math.floor(serverConfig.AUTH_TOKEN_EXPIRY_TIME / 60);

    const html = getLinkEmailBody(email, link);

    expect(html).toContain(email);
    expect(html).toContain(link);
    expect(html).toContain(serverConfig.APP_NAME);
    expect(html).toContain(`${expiryMinutes} minutes`);
  });
});
