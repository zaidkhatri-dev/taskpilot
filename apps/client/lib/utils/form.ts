import { ZodObject } from "zod";
import type { FieldError, FormActionState } from "@/types/form";
export function validateAction(
  formData: Record<string, unknown>,
  schema: ZodObject,
): FormActionState {
  const result = schema.safeParse(formData);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));

    return {
      success: false,
      message: "Validation failed",
      errors,
      data: null,
      values: formData,
    };
  }

  return {
    success: true,
    message: "Validation successful",
    errors: null,
    data: result.data,
    values: formData,
  };
}

export const cleanFormData = (formData: FormData): Record<string, unknown> =>
  Object.fromEntries(
    [...formData].filter(([key]) => !key.startsWith("$ACTION_")),
  );

export function getFieldError(
  errors: FieldError[] | null,
  path: string,
): string | undefined {
  return errors?.find((e) => e.path === path)?.message;
}

function isDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  if (
    typeof a !== "object" ||
    a === null ||
    typeof b !== "object" ||
    b === null
  ) {
    return false;
  }

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);

  if (keysA.length !== keysB.length) return false;

  return keysA.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      isDeepEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
  );
}

export function isFormDirty<T extends Record<string, unknown>>(
  formData: T,
  initialData: T,
): boolean {
  return !isDeepEqual(formData, initialData);
}
