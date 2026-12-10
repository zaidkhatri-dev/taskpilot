"use client";

import type { Board } from "@repo/shared/contracts/response/board";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Plus } from "lucide-react";
import { IssueCard } from "@/components/issue/IssueCard";
import { CreateIssueForm } from "@/components/issue/forms/CreateIssueForm";
import { SectionActionMenu } from "@/components/section/SectionActionMenu";
import { SectionBadge } from "@/components/section/SectionBadge";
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
    disabled: !canUpdateSection,
  });

  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-[70vh] w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-transparent p-3 transition-shadow",
        isDragging && "opacity-60 shadow-lg ring-2 ring-primary/30",
      )}
    >
      {/* Section header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          {canUpdateSection && (
            <button
              ref={handleRef}
              type="button"
              aria-label="Drag section"
              className="flex cursor-grab items-center justify-center rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </button>
          )}
          <SectionBadge title={section.title} index={index} />
          <span className="text-xs text-muted-foreground">
            {section.issues.length}
          </span>
        </div>
        <SectionActionMenu
          workspaceId={workspaceId}
          boardId={boardId}
          section={{ id: section.id, title: section.title }}
        />
      </div>

      {/* Issue cards */}
      {section.issues.length > 0 && (
        <div className="flex flex-col gap-2">
          {section.issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              workspaceId={workspaceId}
            />
          ))}
        </div>
      )}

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
  );
};

export default SectionCard;
