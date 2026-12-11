"use client";

import type { Board } from "@repo/shared/contracts/response/board";
import { useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { Plus } from "lucide-react";
import { IssueList } from "@/components/issue/IssueList";
import { CreateIssueForm } from "@/components/issue/forms/CreateIssueForm";
import { SectionCardHeader } from "@/components/section/SectionCardHeader";
import { Card } from "@/components/ui/card";
import { useWorkspacePermission } from "@/hooks/workspace";
import { cn } from "cn";

type Section = Board["sections"][number];

export interface SectionCardProps {
  section: Section;
  index: number;
  workspaceId: string;
  boardId: string;
}

export const SectionCard = ({
  section,
  index,
  workspaceId,
  boardId,
}: SectionCardProps) => {
  const canUpdateSection = useWorkspacePermission(
    workspaceId,
    "section:update",
  );
  const { ref, handleRef, isDragging } = useSortable({
    id: section.id,
    index,
    type: "section",
    accept: "section",
    disabled: !canUpdateSection,
  });
  const { ref: columnRef } = useDroppable({
    id: `column:${section.id}`,
    type: "column",
    accept: "issue",
    data: { sectionId: section.id },
    collisionPriority: 1,
  });

  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-[70vh] w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-transparent p-3 transition-shadow",
        isDragging && "opacity-60 shadow-lg ring-2 ring-primary/30",
      )}
    >
      <SectionCardHeader
        section={section}
        index={index}
        workspaceId={workspaceId}
        boardId={boardId}
        canUpdateSection={canUpdateSection}
        handleRef={handleRef}
      />

      <div ref={columnRef} className="flex flex-1 flex-col gap-3">
        <IssueList
          issues={section.issues}
          sectionId={section.id}
          workspaceId={workspaceId}
          boardId={boardId}
        />

        <CreateIssueForm
          workspaceId={workspaceId}
          boardId={boardId}
          sectionId={section.id}
          triggerIsNativeButton={false}
          trigger={
            <Card className="flex cursor-default flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-muted-foreground/25 bg-secondary/50 px-2.5 py-1.5 shadow-none ring-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-muted-foreground/50 hover:bg-secondary hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Plus className="size-4 text-muted-foreground" />
              <span className="font-heading text-sm font-medium text-foreground">
                Add Issue
              </span>
            </Card>
          }
        />
      </div>
    </div>
  );
};

export default SectionCard;
