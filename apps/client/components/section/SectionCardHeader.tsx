"use client";

import type { Ref } from "react";
import type { Board } from "@repo/shared/contracts/response/board";
import { GripVertical } from "lucide-react";
import { SectionActionMenu } from "@/components/section/SectionActionMenu";
import { SectionBadge } from "@/components/section/SectionBadge";

type Section = Board["sections"][number];

export interface SectionCardHeaderProps {
  section: Section;
  index: number;
  workspaceId: string;
  boardId: string;
  canUpdateSection: boolean;
  handleRef: Ref<HTMLButtonElement>;
}

export const SectionCardHeader = ({
  section,
  index,
  workspaceId,
  boardId,
  canUpdateSection,
  handleRef,
}: SectionCardHeaderProps) => {
  return (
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
  );
};
