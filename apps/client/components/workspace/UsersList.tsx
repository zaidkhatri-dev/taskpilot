"use client";

import { useState } from "react";
import { notFound } from "next/navigation";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { ApiError } from "@/lib/utils/network";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UsersTable } from "@/components/workspace/UsersTable";
import { UsersMobileCards } from "@/components/workspace/UsersMobileCards";
import { useDebounce } from "@/hooks/use-debounce";
import { useWorkspaceUsers } from "@/hooks/workspace";

type UserStatus = "accepted" | "pending";

export interface UsersListProps {
  workspaceId: string;
}

const PAGE_SIZE = 10;

export function UsersList({ workspaceId }: UsersListProps) {
  const [status, setStatus] = useState<UserStatus>("accepted");
  const [page, setPage] = useState(1);
  const [nameInput, setNameInput] = useState("");
  const debouncedName = useDebounce(nameInput, 400);

  const { data, isPending, isError, error } = useWorkspaceUsers(workspaceId, {
    status,
    page,
    limit: PAGE_SIZE,
    name: debouncedName || undefined,
  });

  if (isError && !data) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const totalPages = data?.totalPages ?? 1;
  const users = data?.users ?? [];
  const emptyMessage = debouncedName
    ? `No ${status} members match "${debouncedName}".`
    : `No ${status} members found.`;

  function handleTabChange(newStatus: UserStatus) {
    setStatus(newStatus);
    setPage(1);
    setNameInput("");
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setNameInput(e.target.value);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by name…"
            className="pl-9"
            value={nameInput}
            onChange={handleNameChange}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-4xl border border-border bg-muted/40 p-1">
          {(["accepted", "pending"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabChange(tab)}
              className={`rounded-3xl px-4 py-1.5 text-sm font-medium capitalize transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                status === tab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <UsersTable
        workspaceId={workspaceId}
        users={users}
        status={status}
        isPending={isPending}
        emptyMessage={emptyMessage}
      />

      <UsersMobileCards
        workspaceId={workspaceId}
        users={users}
        status={status}
        isPending={isPending}
        emptyMessage={emptyMessage}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isPending}
              aria-label="Previous page"
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || isPending}
              aria-label="Next page"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
