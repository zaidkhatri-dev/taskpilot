"use client";

import type { Ref } from "react";
import { GripHorizontal } from "lucide-react";
import { cn } from "cn";
import { formatShortDate, isDatePast } from "@/lib/utils/formatting";
import {
  IssueActionMenu,
  type IssueActionTarget,
} from "@/components/issue/IssueActionMenu";
import { Badge } from "@/components/ui/badge";

export interface IssueCardHeaderProps {
  workspaceId: string;
  issue: IssueActionTarget;
  canMoveIssue: boolean;
  handleRef: Ref<HTMLButtonElement>;
}

export const IssueCardHeader = ({
  workspaceId,
  issue,
  canMoveIssue,
  handleRef,
}: IssueCardHeaderProps) => {
  const { deadline } = issue;
  const isOverdue = deadline ? isDatePast(deadline) : false;

  return (
    <div className="flex h-7 items-center justify-between min-w-0">
      <div className="flex items-center gap-1.5">
        {canMoveIssue && (
          <button
            ref={handleRef}
            type="button"
            aria-label="Drag issue"
            onClick={(e) => e.stopPropagation()}
            className="flex cursor-grab items-center justify-center rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground active:cursor-grabbing"
          >
            <GripHorizontal className="size-4" />
          </button>
        )}
        {deadline ? (
          <span
            className={cn(
              "shrink-0 text-xs font-medium",
              isOverdue ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {formatShortDate(deadline)}
          </span>
        ) : (
          <div className="mt-auto flex items-center justify-start">
            <Badge
              variant="outline"
              className="font-normal text-muted-foreground"
            >
              No deadline
            </Badge>
          </div>
        )}
      </div>
      <IssueActionMenu workspaceId={workspaceId} issue={issue} />
    </div>
  );
};
