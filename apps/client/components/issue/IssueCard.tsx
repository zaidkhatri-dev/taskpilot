"use client";

import { useState } from "react";
import type { Board } from "@repo/shared/contracts/response/board";
import { IssueCardHeader } from "@/components/issue/IssueCardHeader";
import { IssueDetailDialog } from "@/components/issue/IssueDetailDialog";
import { Badge } from "@/components/ui/badge";
import { UserIdentityCellWithoutEmail } from "@/components/workspace/UserIdentityCell";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueCardProps {
  issue: Issue;
  workspaceId: string;
}

export const IssueCard = ({ issue, workspaceId }: IssueCardProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex cursor-default flex-col gap-2 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-sm transition-all duration-200 hover:border-foreground/25 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IssueCardHeader workspaceId={workspaceId} issue={issue} />
        <p className="h-10 text-sm font-medium line-clamp-2">
          {issue.title}
        </p>
        {issue.assignedTo ? (
          <UserIdentityCellWithoutEmail
            firstName={issue.assignedTo.firstName}
            lastName={issue.assignedTo.lastName}
            avatarId={issue.assignedTo.avatarId}
            size="sm"
            className="mt-auto h-6 justify-start text-muted-foreground"
          />
        ) : (
          <div className="mt-auto flex h-6 items-center justify-start">
            <Badge
              variant="outline"
              className="border-amber-500/30 bg-amber-500/10 font-normal text-amber-700 dark:text-amber-400"
            >
              Unassigned
            </Badge>
          </div>
        )}
      </div>

      <IssueDetailDialog
        workspaceId={workspaceId}
        issueId={issue.id}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
};

export default IssueCard;
