"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/lib/utils/network";
import { Button } from "@/components/ui/button";
import { useBoard } from "@/hooks/board";
import { useWorkspacePermission } from "@/hooks/workspace";
import { SectionList } from "@/components/section/SectionList";
import { CreateSectionForm } from "@/components/section/forms/CreateSectionForm";
import { BoardViewSkeleton } from "@/components/board/skeletons/BoardViewSkeleton";
import { formatName } from "@/lib/utils/formatting";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { IssueInfoDialog } from "@/components/issue/IssueInfoDialog";
import { BoardActiveUsers } from "@/components/ws/BoardActiveUsers";

export interface BoardViewProps {
  workspaceId: string;
  boardId: string;
}

export function BoardView({ workspaceId, boardId }: BoardViewProps) {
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

  if (isError && !board) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="relative flex h-[calc(100dvh-3rem)] flex-col overflow-hidden md:h-dvh">
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            aria-label="Back to workspace"
            render={
              <Link href={`/w/${workspaceId}`} className="cursor-default" />
            }
          >
            <ArrowLeft data-icon="inline-start" />
          </Button>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            {formatName(board?.board.name) ?? "Board"}
          </h1>
        </div>
        <BoardActiveUsers workspaceId={workspaceId} boardId={boardId} />
      </header>

      <ScrollArea className="flex min-h-0 flex-1 flex-col **:data-[slot=scroll-area-viewport]:flex **:data-[slot=scroll-area-viewport]:flex-col">
        {isPending ? (
          <BoardViewSkeleton />
        ) : board && board.sections.length > 0 ? (
          <SectionList
            sections={board.sections}
            workspaceId={workspaceId}
            boardId={boardId}
            canCreateSection={canCreateSection}
          />
        ) : (
          <div className="m-6 flex flex-1 items-center justify-center rounded-2xl border border-dashed p-12 text-center">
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
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <div className="fixed right-4 bottom-4 z-10">
        <IssueInfoDialog workspaceId={workspaceId} />
      </div>
    </div>
  );
}
