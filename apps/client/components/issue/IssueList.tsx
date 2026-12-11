"use client";

import type { Board } from "@repo/shared/contracts/response/board";
import { IssueCard } from "@/components/issue/IssueCard";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueListProps {
  issues: Issue[];
  workspaceId: string;
}

export const IssueList = ({ issues, workspaceId }: IssueListProps) => {
  if (issues.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} workspaceId={workspaceId} />
      ))}
    </div>
  );
};
