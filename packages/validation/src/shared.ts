import z from "zod";

export const emailSchema = z
  .string("Invalid email format")
  .trim()
  .toLowerCase()
  .pipe(z.email("Invalid email format"));

export const userNameSchema = z
  .string("Invalid username format")
  .trim()
  .min(1, "Username must be at least 1 character long")
  .max(30, "Username must be at most 30 characters long")
  .regex(
    /^[a-z0-9_.]+$/,
    "Username can only contain lowercase letters, numbers, underscores, and dots",
  );

export const nameSchema50 = z
  .string("Invalid name format")
  .trim()
  .toLowerCase()
  .min(1, "Must be at least 1 character long")
  .max(50, "Must be at most 50 characters long");

export const nameSchema100 = z
  .string("Invalid name format")
  .trim()
  .toLowerCase()
  .min(1, "Name must be at least 1 character long")
  .max(100, "Name must be at most 100 characters long");

export const nameSchema200 = z
  .string("Invalid name format")
  .trim()
  .toLowerCase()
  .min(1, "Name must be at least 1 character long")
  .max(200, "Name must be at most 200 characters long");

export const idSchema = z.object({
  id: z.uuid("Invalid ID format"),
});

export const workspaceMembershipRoles = z.enum(["admin", "member"]);

export const descriptionSchema = z
  .string("Invalid description format")
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable();

export const deadlineSchema = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .pipe(z.iso.date("Invalid date format").nullable());

export const nullableIdSchema = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .pipe(z.uuid("Invalid ID format").nullable());

export const contentSchema = z.string("Invalid comment format").trim();

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const tokenSchema = z
  .string("Invalid token format")
  .length(64, "The provided URL is invalid");
