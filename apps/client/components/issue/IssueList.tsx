"use client";

import type { Board } from "@repo/shared/contracts/response/board";
import { IssueCard } from "@/components/issue/IssueCard";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueListProps {
  issues: Issue[];
  sectionId: string;
  workspaceId: string;
  boardId: string;
}

export const IssueList = ({
  issues,
  sectionId,
  workspaceId,
  boardId,
}: IssueListProps) => {
  if (issues.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {issues.map((issue, index) => (
        <IssueCard
          key={issue.id}
          issue={issue}
          index={index}
          sectionId={sectionId}
          workspaceId={workspaceId}
          boardId={boardId}
        />
      ))}
    </div>
  );
};
