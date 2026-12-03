"use client";

import { useParams } from "next/navigation";
import { Plus } from "lucide-react";
import { useBoard } from "@/hooks/board";
import { useWorkspacePermission } from "@/hooks/workspace";
import { SectionCard } from "@/components/board/cards/SectionCard";
import { CreateSectionForm } from "@/components/section/forms/CreateSectionForm";
import { Skeleton } from "@/components/ui/skeleton";
import { formatName } from "@/lib/utils/formatting";
import { Card } from "@/components/ui/card";

function BoardPageSkeleton() {
  return (
    <div className="flex gap-4 p-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-3"
        >
          <Skeleton className="h-6 w-24 rounded-md" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, j) => (
              <Skeleton key={j} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RoutePage() {
  const { workspaceId, boardId } = useParams<{
    workspaceId: string;
    boardId: string;
  }>();

  const canCreateSection = useWorkspacePermission(
    workspaceId,
    "section:create",
  );

  const {
    data: board,
    isPending,
    isError,
    error,
  } = useBoard(workspaceId, boardId);

  if (isError && !board) throw error;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {formatName(board?.board.name) ?? "Board"}
        </h1>
      </header>

      <div className="flex flex-1 overflow-x-auto">
        {isPending ? (
          <BoardPageSkeleton />
        ) : board && board.sections.length > 0 ? (
          <div className="flex items-start gap-4 p-6">
            {board.sections.map((section) => (
              <SectionCard
                key={section.id}
                section={section}
                workspaceId={workspaceId}
                boardId={boardId}
              />
            ))}

            {canCreateSection && (
              <CreateSectionForm
                workspaceId={workspaceId}
                boardId={boardId}
                triggerIsNativeButton={false}
                trigger={
                  <Card className="flex min-h-60 w-72 shrink-0 cursor-default flex-col items-center justify-center gap-3 border-2 border-dashed border-muted-foreground/25 bg-transparent p-6 shadow-none ring-0 transition-all duration-200 hover:-translate-y-1 hover:border-muted-foreground/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <div className="flex size-9 items-center justify-center rounded-full bg-background shadow-xs">
                      <Plus className="size-4 text-muted-foreground" />
                    </div>
                    <span className="font-heading text-base font-medium text-foreground">
                      Add Section
                    </span>
                  </Card>
                }
              />
            )}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed m-6 p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="flex flex-col items-center gap-2">
                <h3 className="text-lg font-semibold text-foreground">
                  No sections yet
                </h3>
                <p className="text-sm text-muted-foreground">
                  Add sections to organize your board.
                </p>
              </div>
              {canCreateSection && (
                <CreateSectionForm
                  workspaceId={workspaceId}
                  boardId={boardId}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
