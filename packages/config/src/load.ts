import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const nodeEnvSchema = z
  .enum(["development", "production", "test"])
  .default("development");

const fail = (message: string): never => {
  console.error(`Invalid configuration:\n${message}`);
  process.exit(1);
};

/**
 * settings: non-secret. config/<NODE_ENV>.json, overridable by env vars.
 * secrets: read from env vars only.
 */
export const loadConfig = <S extends z.ZodObject, K extends z.ZodObject>(
  settings: S,
  secrets: K,
): { NODE_ENV: z.infer<typeof nodeEnvSchema> } & z.infer<S> & z.infer<K> => {
  const NODE_ENV = nodeEnvSchema.parse(process.env.NODE_ENV);
  const path = resolve(process.cwd(), "config", `${NODE_ENV}.json`);
  if (!existsSync(path)) fail(`Missing ${path}`);
  const file: Record<string, unknown> = JSON.parse(readFileSync(path, "utf8"));

  // Stops a secret (or a typo) from being committed to the JSON file.
  const stray = Object.keys(file).filter((key) => !(key in settings.shape));
  if (stray.length) fail(`Keys not allowed in ${path}: ${stray.join(", ")}`);

  const s = settings.safeParse({ ...file, ...process.env });
  const k = secrets.safeParse(process.env);
  if (!s.success) fail(z.prettifyError(s.error));
  if (!k.success) fail(z.prettifyError(k.error));

  return { NODE_ENV, ...(s.data as z.output<S>), ...(k.data as z.output<K>) };
};
