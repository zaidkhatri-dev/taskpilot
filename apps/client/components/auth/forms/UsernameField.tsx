"use client";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useDebounce } from "@/hooks/use-debounce";
import { useCheckUsernameAvailability } from "@/hooks/user";
import { checkUsernameAvailabilitySchema } from "@repo/validation/user";
import { CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";

interface UsernameFieldProps {
  defaultValue?: string;
  error?: string;
  name?: string;
  id?: string;
  label?: string;
  required?: boolean;
}

export function UsernameField({
  defaultValue = "",
  error,
  name = "username",
  id = "username",
  label = "Username",
  required = true,
}: UsernameFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const debouncedValue = useDebounce(value, 400);

  const trimmedValue = value.trim();
  const debouncedTrimmed = debouncedValue.trim();
  const isDebouncing = trimmedValue !== debouncedTrimmed;

  const validationResult = checkUsernameAvailabilitySchema.safeParse({
    username: debouncedTrimmed,
  });

  const shouldCheck =
    debouncedTrimmed.length > 0 && !isDebouncing && validationResult.success;

  const {
    data,
    isLoading,
    isError,
    error: queryError,
  } = useCheckUsernameAvailability(debouncedTrimmed, shouldCheck);

  if (isError && queryError) throw queryError;

  const showServerError = Boolean(error) && value === defaultValue;
  const showValidationError =
    debouncedTrimmed.length > 0 && !isDebouncing && !validationResult.success;
  const showChecking =
    trimmedValue.length > 0 && (isDebouncing || (shouldCheck && isLoading));
  const showAvailabilityError =
    shouldCheck && !isLoading && data !== undefined && !data.isAvailable;
  const showAvailable = shouldCheck && !isLoading && Boolean(data?.isAvailable);

  const isInvalid = showServerError || showValidationError;

  const errorMessage = showServerError
    ? error
    : showValidationError
      ? (validationResult.error.issues[0]?.message ?? "Invalid username")
      : undefined;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          type="text"
          name={name}
          id={id}
          required={required}
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={isInvalid}
          aria-describedby={isInvalid ? `${id}-error` : `${id}-desc`}
        />
        {(showChecking ||
          showAvailable ||
          showAvailabilityError ||
          showValidationError) && (
          <InputGroupAddon align="inline-end">
            {showChecking ? (
              <Spinner />
            ) : showAvailable ? (
              <CheckCircle2 className="size-4 text-success" />
            ) : (
              <XCircle className="size-4 text-destructive" />
            )}
          </InputGroupAddon>
        )}
      </InputGroup>
      <div className="min-h-6">
        {isInvalid && errorMessage ? (
          <FieldError id={`${id}-error`}>{errorMessage}</FieldError>
        ) : showAvailabilityError ? (
          <FieldDescription id={`${id}-desc`} className="text-destructive">
            Username is not available
          </FieldDescription>
        ) : showChecking ? (
          <FieldDescription id={`${id}-desc`}>
            Checking availability...
          </FieldDescription>
        ) : showAvailable ? (
          <FieldDescription id={`${id}-desc`} className="text-success">
            Username is available
          </FieldDescription>
        ) : (
          <FieldDescription id={`${id}-desc`}>
            Choose a unique username
          </FieldDescription>
        )}
      </div>
    </Field>
  );
}
