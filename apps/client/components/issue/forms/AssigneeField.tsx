"use client";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDebounce } from "@/hooks/use-debounce";
import { useWorkspaceAllUsers } from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";
import type { WorkspaceAllUsers } from "@repo/contracts/response/workspace";
import { cn } from "cn";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { useState } from "react";

interface AssigneeFieldProps {
  workspaceId: string;
  value: WorkspaceAllUsers | null;
  onChange: (user: WorkspaceAllUsers | null) => void;
  error?: string;
}

const getUserDisplayName = (user: WorkspaceAllUsers, isCurrentUser = false) => {
  const fullName = formatName(`${user.firstName ?? ""} ${user.lastName ?? ""}`);
  const baseName = fullName || "Unnamed User";
  return isCurrentUser ? `${baseName} (You)` : baseName;
};

export const AssigneeField = ({
  workspaceId,
  value,
  onChange,
  error,
}: AssigneeFieldProps) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);

  const {
    data: rawUsers = [],
    isLoading,
    isError,
    error: usersError,
  } = useWorkspaceAllUsers(
    workspaceId,
    debouncedSearch.trim() || undefined,
    open,
  );

  if (isError && usersError) throw usersError;

  const users = rawUsers.filter((user): user is WorkspaceAllUsers =>
    Boolean(user),
  );

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor="assignedToId">Assigned To</FieldLabel>
      <div className="flex items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                id="assignedToId"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                data-empty={!value}
                aria-invalid={!!error}
                aria-describedby={
                  error ? "assignedTo-error" : "assignedTo-desc"
                }
                className="flex-1 justify-between font-normal data-[empty=true]:text-muted-foreground"
              />
            }
          >
            <span className="truncate">
              {value ? getUserDisplayName(value) : "Select assignee"}
            </span>
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
          </PopoverTrigger>
          <PopoverContent className="w-(--anchor-width) p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Search member..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <ScrollArea className="h-32 -mr-1 pr-2">
                <CommandList className="max-h-none overflow-visible">
                  {isLoading ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                      Loading...
                    </div>
                  ) : (
                    <>
                      <CommandEmpty>No members found.</CommandEmpty>
                      <CommandGroup>
                        {value && (
                          <CommandItem
                            value="unassigned"
                            onSelect={() => {
                              onChange(null);
                              setOpen(false);
                            }}
                          >
                            Unassigned
                          </CommandItem>
                        )}
                        {users.map((user, index) => (
                          <CommandItem
                            key={user.userId}
                            value={user.userId}
                            onSelect={() => {
                              onChange(
                                user.userId === value?.userId ? null : user,
                              );
                              setOpen(false);
                            }}
                          >
                            <span className="truncate">
                              {getUserDisplayName(user, index === 0)}
                            </span>
                            <Check
                              className={cn(
                                "ml-auto size-4",
                                value?.userId === user.userId
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </>
                  )}
                </CommandList>
              </ScrollArea>
            </Command>
          </PopoverContent>
        </Popover>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear assignee"
            onClick={() => onChange(null)}
          >
            <X className="size-4" />
          </Button>
        )}
      </div>
      <div className="min-h-6">
        {error ? (
          <FieldError id="assignedTo-error">{error}</FieldError>
        ) : (
          <FieldDescription id="assignedTo-desc">
            Assign this issue to a workspace member
          </FieldDescription>
        )}
      </div>
    </Field>
  );
};
