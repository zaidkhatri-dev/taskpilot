"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/lib/utils/network";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useIssue } from "@/hooks/issue";
import { IssueDetailSkeleton } from "@/components/issue/skeletons/IssueDetailSkeleton";
import { IssueCommentsSection } from "@/components/comment/IssueCommentsSection";
import { IssueDetailContent } from "@/components/issue/IssueDetailContent";
import { formatName } from "@/lib/utils/formatting";

export interface IssueDetailViewProps {
  workspaceId: string;
  boardId: string;
  issueId: string;
}

export function IssueDetailView({
  workspaceId,
  boardId,
  issueId,
}: IssueDetailViewProps) {
  const {
    data: issue,
    isPending,
    isError,
    error,
  } = useIssue(workspaceId, issueId);

  if (isError && !issue) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            aria-label="Back to board"
            render={
              <Link
                href={`/w/${workspaceId}/b/${boardId}`}
                className="cursor-default"
              />
            }
          >
            <ArrowLeft data-icon="inline-start" />
          </Button>
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {issue ? formatName(issue.title) : "Issue Details"}
          </h1>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <div className="mx-auto w-full max-w-4xl p-6">
          {isPending || !issue ? (
            <IssueDetailSkeleton />
          ) : (
            <div className="space-y-6">
              <IssueDetailContent issue={issue} />
              <Separator />
              <IssueCommentsSection
                workspaceId={workspaceId}
                issueId={issueId}
              />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export default IssueDetailView;
