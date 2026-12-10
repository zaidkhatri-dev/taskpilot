"use client";

import { cn } from "cn";
import { formatShortDate, isDatePast } from "@/lib/utils/formatting";
import { IssueActionMenu } from "@/components/issue/IssueActionMenu";
import type { IssueUpdateTarget } from "@/components/issue/forms/UpdateIssueForm";
import { Badge } from "@/components/ui/badge";

export interface IssueCardHeaderProps {
  workspaceId: string;
  issue: IssueUpdateTarget;
}

export const IssueCardHeader = ({
  workspaceId,
  issue,
}: IssueCardHeaderProps) => {
  const { deadline } = issue;
  const isOverdue = deadline ? isDatePast(deadline) : false;

  return (
    <div className="flex h-7 items-center justify-between min-w-0">
      <div className="flex items-center gap-1.5">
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
