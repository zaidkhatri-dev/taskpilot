"use client";

import { useBoard } from "@/hooks/board";
import { useWorkspacePermission } from "@/hooks/workspace";
import { SectionList } from "@/components/section/SectionList";
import { CreateSectionForm } from "@/components/section/forms/CreateSectionForm";
import { BoardViewSkeleton } from "@/components/board/skeletons/BoardViewSkeleton";
import { formatName } from "@/lib/utils/formatting";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { IssueInfoDialog } from "@/components/issue/IssueInfoDialog";

export interface BoardViewProps {
  workspaceId: string;
  boardId: string;
}

export const BoardView = ({ workspaceId, boardId }: BoardViewProps) => {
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
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {formatName(board?.board.name) ?? "Board"}
        </h1>
      </header>

      <ScrollArea className="flex flex-1 flex-col **:data-[slot=scroll-area-viewport]:flex **:data-[slot=scroll-area-viewport]:flex-col">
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

      <div className="absolute right-4 bottom-4 z-10">
        <IssueInfoDialog workspaceId={workspaceId} />
      </div>
    </div>
  );
};
