import { describe, expect, test } from "bun:test";
import path from "path";
import { getLogoPath, getLogoUrl } from "./logo.js";

describe("logo", () => {
  test("getLogoPath resolves to public/logo.webp", () => {
    const logoPath = getLogoPath();
    expect(path.isAbsolute(logoPath)).toBe(true);
    expect(logoPath.endsWith(path.join("public", "logo.webp"))).toBe(true);
  });

  test("getLogoUrl appends /logo to the server URL", () => {
    expect(getLogoUrl("https://api.taskpilot.dev")).toBe(
      "https://api.taskpilot.dev/logo",
    );
  });
});
