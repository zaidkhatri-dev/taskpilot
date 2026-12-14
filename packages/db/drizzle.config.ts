import { defineConfig } from "drizzle-kit";
import "dotenv/config";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set for @repo/db");

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/*.ts",
  dialect: "postgresql",
  dbCredentials: {
    url,
  },
});
