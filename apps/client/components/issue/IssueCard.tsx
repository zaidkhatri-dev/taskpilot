"use client";

import type { Board } from "@repo/contracts/response/board";
import { IssueCardHeader } from "@/components/issue/IssueCardHeader";
import { IssueCardAssignee } from "@/components/issue/IssueCardAssignee";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueCardProps {
  issue: Issue;
}

export const IssueCard = ({ issue }: IssueCardProps) => {
  return (
    <div className="flex cursor-default flex-col gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-sm transition-all duration-200 hover:border-foreground/25 hover:shadow-md">
      <IssueCardHeader title={issue.title} deadline={issue.deadline} />
      {issue.description && (
        <p className="text-xs text-muted-foreground line-clamp-2">
          {issue.description}
        </p>
      )}
      <IssueCardAssignee assignedTo={issue.assignedTo} />
    </div>
  );
};

export default IssueCard;
