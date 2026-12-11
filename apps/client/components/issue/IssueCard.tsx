"use client";

import { useState } from "react";
import type { Board } from "@repo/shared/contracts/response/board";
import { useSortable } from "@dnd-kit/react/sortable";
import { IssueCardHeader } from "@/components/issue/IssueCardHeader";
import { IssueDetailDialog } from "@/components/issue/IssueDetailDialog";
import { Badge } from "@/components/ui/badge";
import { UserIdentityCellWithoutEmail } from "@/components/workspace/UserIdentityCell";
import { useMe } from "@/hooks/user";
import { useWorkspacePermission, useWorkspaceRole } from "@/hooks/workspace";
import { canModifyIssue } from "@repo/shared/utility/issue";
import { cn } from "cn";
import { formatName } from "@/lib/utils/formatting";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueCardProps {
  issue: Issue;
  index: number;
  sectionId: string;
  workspaceId: string;
}

export const IssueCard = ({
  issue,
  index,
  sectionId,
  workspaceId,
}: IssueCardProps) => {
  const [open, setOpen] = useState(false);
  const { data: me } = useMe();
  const role = useWorkspaceRole(workspaceId);
  const hasUpdatePermission = useWorkspacePermission(
    workspaceId,
    "issue:update",
  );

  const meId = me?.id;
  const isCreator = Boolean(
    meId && issue.createdById && meId === issue.createdById,
  );
  const canMoveIssue = Boolean(
    role && hasUpdatePermission && canModifyIssue(role, isCreator),
  );

  const { ref, handleRef, isDragging } = useSortable({
    id: issue.id,
    index,
    type: "issue",
    accept: "issue",
    group: sectionId,
    disabled: !canMoveIssue,
  });

  return (
    <>
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "flex cursor-default flex-col gap-2 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-sm transition-all duration-200 hover:border-foreground/25 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isDragging && "opacity-60 shadow-lg ring-2 ring-primary/30",
        )}
      >
        <IssueCardHeader
          workspaceId={workspaceId}
          issue={issue}
          canMoveIssue={canMoveIssue}
          handleRef={handleRef}
        />
        <p className="h-10 text-sm font-medium line-clamp-2">
          {formatName(issue.title)}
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
