"use client";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

interface DescriptionFieldProps
  extends Omit<React.ComponentProps<"textarea">, "children"> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const DescriptionField = ({
  id = "description",
  label = "Description",
  helperText,
  error,
  className,
  ...props
}: DescriptionFieldProps) => {
  const errorId = `${id}-error`;
  const descId = `${id}-desc`;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <ScrollArea
        className={cn(
          "h-16 w-full rounded-2xl border border-transparent bg-input/50 transition-[color,box-shadow,background-color] has-[[data-slot=textarea]:focus-visible]:border-ring has-[[data-slot=textarea]:focus-visible]:ring-3 has-[[data-slot=textarea]:focus-visible]:ring-ring/30 has-[[data-slot=textarea][aria-invalid=true]]:border-destructive has-[[data-slot=textarea][aria-invalid=true]]:ring-3 has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=textarea][aria-invalid=true]]:border-destructive/50 dark:has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/40",
          className,
        )}
      >
        <Textarea
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? descId : undefined}
          className="min-h-full resize-none rounded-none border-0 bg-transparent focus-visible:border-transparent focus-visible:ring-0"
          {...props}
        />
      </ScrollArea>
      {(error || helperText) && (
        <div className="min-h-6">
          {error ? (
            <FieldError id={errorId}>{error}</FieldError>
          ) : (
            <FieldDescription id={descId}>{helperText}</FieldDescription>
          )}
        </div>
      )}
    </Field>
  );
};
