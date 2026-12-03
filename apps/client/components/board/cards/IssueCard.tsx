"use client";

import type { Board } from "@repo/contracts/response/board";
import { formatName } from "@/lib/utils/formatting";

type Issue = Board["sections"][number]["issues"][number];

export interface IssueCardProps {
  issue: Issue;
}

export const IssueCard = ({ issue }: IssueCardProps) => {
  return (
    <div className="rounded-xl border bg-card px-4 py-3 shadow-xs transition-shadow duration-200 hover:shadow-sm cursor-default">
      <p className="text-sm font-medium text-foreground leading-snug">
        {formatName(issue.title)}
      </p>
      {issue.description && (
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
          {issue.description}
        </p>
      )}
    </div>
  );
};

export default IssueCard;
