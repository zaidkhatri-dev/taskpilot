"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { useState } from "react";

interface DeadlineFieldProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  error?: string;
}

export const DeadlineField = ({
  value,
  onChange,
  error,
}: DeadlineFieldProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor="deadline">Deadline</FieldLabel>
      <div className="flex items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                id="deadline"
                variant="outline"
                data-empty={!value}
                aria-invalid={!!error}
                aria-describedby={error ? "deadline-error" : "deadline-desc"}
                className="flex-1 justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
              />
            }
          >
            <CalendarIcon />
            {value ? format(value, "PPP") : <span>Pick a date</span>}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value}
              onSelect={(date) => {
                onChange(date);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear deadline"
            onClick={() => onChange(undefined)}
          >
            <X className="size-4" />
          </Button>
        )}
      </div>
      <div className="min-h-6">
        {error ? (
          <FieldError id="deadline-error">{error}</FieldError>
        ) : (
          <FieldDescription id="deadline-desc">
            Due date for this issue
          </FieldDescription>
        )}
      </div>
    </Field>
  );
};
