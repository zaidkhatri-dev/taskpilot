"use client";

import { Ellipsis } from "lucide-react";
import { cn } from "cn";
import { formatShortDate, isDatePast } from "@/lib/utils/formatting";

export interface IssueCardHeaderProps {
  deadline: string | null;
}

export const IssueCardHeader = ({ deadline }: IssueCardHeaderProps) => {
  const isOverdue = deadline ? isDatePast(deadline) : false;

  return (
    <div className="flex items-center justify-between min-w-0">
      <div className="flex items-center gap-1.5">
        {deadline && (
          <span
            className={cn(
              "shrink-0 text-xs font-medium",
              isOverdue ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {formatShortDate(deadline)}
          </span>
        )}
      </div>
      <Ellipsis className="size-4 text-muted-foreground" />
    </div>
  );
};
