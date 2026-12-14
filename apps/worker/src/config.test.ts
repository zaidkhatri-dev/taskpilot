import { expect, test } from "bun:test";
import { workerConfig } from "./config.js";

test("uses the test environment", () => {
  expect(workerConfig.NODE_ENV).toBe("test");
  expect(workerConfig.REDIS_URL).toContain("6380");
});
