"use client";

import { useWorkspacePermission } from "@/hooks/workspace";
import { AddCommentForm } from "./forms/AddCommentForm";
import { CommentList } from "./CommentList";

export interface IssueCommentsSectionProps {
  workspaceId: string;
  issueId: string;
}

export const IssueCommentsSection = ({
  workspaceId,
  issueId,
}: IssueCommentsSectionProps) => {
  const canCreateComment = useWorkspacePermission(
    workspaceId,
    "comment:create",
  );

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-medium text-muted-foreground">Comments</h3>

      {canCreateComment && (
        <div className="sticky top-0 z-10 bg-background pt-1 pb-2">
          <AddCommentForm workspaceId={workspaceId} issueId={issueId} />
        </div>
      )}

      <CommentList workspaceId={workspaceId} issueId={issueId} />
    </section>
  );
};
