"use client";

import { ChevronRight } from "lucide-react";
import { formatName, formatShortDate } from "@/lib/utils/formatting";

export interface IssueCardHeaderProps {
  title: string;
  deadline: string | null;
}

export const IssueCardHeader = ({ title, deadline }: IssueCardHeaderProps) => {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <p className="truncate text-sm font-medium text-foreground leading-snug">
        {formatName(title)}
      </p>
      {deadline && (
        <>
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            {formatShortDate(deadline)}
          </span>
        </>
      )}
    </div>
  );
};
