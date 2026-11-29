"use client";

import { useParams } from "next/navigation";
import { useBoard } from "@/hooks/board";
import { SectionCard } from "@/components/board/SectionCard";
import { Skeleton } from "@/components/ui/skeleton";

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

  const { data: board, isPending, isError, error } = useBoard(workspaceId, boardId);

  if (isError && !board) throw error;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {board?.board.name ?? "Board"}
        </h1>
      </header>

      <div className="flex flex-1 overflow-x-auto">
        {isPending ? (
          <BoardPageSkeleton />
        ) : board && board.sections.length > 0 ? (
          <div className="flex gap-4 p-6">
            {board.sections.map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed m-6 p-12 text-center">
            <div className="flex flex-col items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground">
                No sections yet
              </h3>
              <p className="text-sm text-muted-foreground">
                Add sections to organize your board.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
