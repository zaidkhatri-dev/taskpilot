import { describe, expect, test } from "bun:test";
import { DatabaseError } from "pg";
import { dbErrorMapper } from "./db-mapper.js";

const makeDbError = (
  code: string,
  overrides: Partial<Pick<DatabaseError, "constraint" | "column">> = {},
): DatabaseError => {
  const err = new DatabaseError("db error", 0, "error");
  err.code = code;
  if (overrides.constraint !== undefined) err.constraint = overrides.constraint;
  if (overrides.column !== undefined) err.column = overrides.column;
  return err;
};

describe("dbErrorMapper", () => {
  test("maps 23505 unique violation with known constraint and fallback", () => {
    expect(
      dbErrorMapper(makeDbError("23505", { constraint: "users_email_key" })),
    ).toEqual({
      message: "An account with this email already exists.",
      statusCode: 409,
    });

    expect(
      dbErrorMapper(makeDbError("23505", { constraint: "unknown_unique_idx" })),
    ).toEqual({
      message: "Resource already exists.",
      statusCode: 409,
    });
  });

  test("maps 23503 foreign key violation with known constraint", () => {
    expect(
      dbErrorMapper(
        makeDbError("23503", {
          constraint: "boards_workspace_id_workspaces_id_fkey",
        }),
      ),
    ).toEqual({
      message: "The specified workspace does not exist.",
      statusCode: 409,
    });
  });

  test("maps 23502 not-null violation with known column", () => {
    expect(dbErrorMapper(makeDbError("23502", { column: "email" }))).toEqual({
      message: "Email address is required.",
      statusCode: 400,
    });
  });

  test("maps 22001, 22003, 23P01, 23001, 40P01, and 40001 codes", () => {
    expect(dbErrorMapper(makeDbError("22001")).statusCode).toBe(400);
    expect(dbErrorMapper(makeDbError("22003")).statusCode).toBe(400);
    expect(dbErrorMapper(makeDbError("23P01")).statusCode).toBe(409);
    expect(dbErrorMapper(makeDbError("23001")).statusCode).toBe(409);
    expect(dbErrorMapper(makeDbError("40P01")).statusCode).toBe(409);
    expect(dbErrorMapper(makeDbError("40001")).statusCode).toBe(409);
  });

  test("maps schema errors (42703, 42P01) and unknown codes to 500", () => {
    expect(dbErrorMapper(makeDbError("42703"))).toEqual({
      message: "Something went wrong.",
      statusCode: 500,
    });
    expect(dbErrorMapper(makeDbError("42P01"))).toEqual({
      message: "Something went wrong.",
      statusCode: 500,
    });
    expect(dbErrorMapper(makeDbError("99999"))).toEqual({
      message: "Something went wrong.",
      statusCode: 500,
    });
  });
});
