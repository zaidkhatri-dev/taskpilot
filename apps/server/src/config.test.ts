import { expect, test } from "bun:test";
import { serverConfig } from "./config.js";

test("uses the test environment", () => {
  expect(serverConfig.NODE_ENV).toBe("test");
  expect(serverConfig.DATABASE_URL).toContain("taskpilot_test");
});
