"use client";

import type { Board } from "@repo/contracts/response/board";
import { IssueCard } from "./IssueCard";

type Section = Board["sections"][number];

export interface SectionCardProps {
  section: Section;
}

export const SectionCard = ({ section }: SectionCardProps) => {
  return (
    <div className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-3">
      {/* Section header */}
      <div className="flex items-center gap-2 px-1">
        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
          {section.title}
        </span>
        <span className="text-xs text-muted-foreground">
          {section.issues.length}
        </span>
      </div>

      {/* Issue cards */}
      <div className="flex flex-col gap-2">
        {section.issues.length > 0 ? (
          section.issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        ) : (
          <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
            No issues
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionCard;
