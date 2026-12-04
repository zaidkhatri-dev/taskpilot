"use client";

import type { Board } from "@repo/contracts/response/board";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";
import { IssueCard } from "@/components/issue/IssueCard";
import { SectionActionMenu } from "@/components/section/SectionActionMenu";
import { SectionBadge } from "@/components/section/SectionBadge";
import { useWorkspacePermission } from "@/hooks/workspace";
import { cn } from "cn";

type Section = Board["sections"][number];

export interface SectionCardProps {
  section: Section;
  index: number;
  workspaceId: string;
}

export const SectionCard = ({
  section,
  index,
  workspaceId,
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
        "flex w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-3 transition-shadow",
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
          section={{ id: section.id, title: section.title }}
        />
      </div>

      {/* Issue cards */}
      <div className="flex flex-col gap-2">
        {section.issues.length > 0 ? (
          section.issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        ) : (
          <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
            No issues
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionCard;
