"use client";

import type { GetIssueCommentsResponse } from "@repo/shared/contracts/response/issue";
import { Badge } from "@/components/ui/badge";
import { UserIdentityCellWithoutEmail } from "@/components/workspace/UserIdentityCell";
import { formatDate, formatRelativeTime } from "@/lib/utils/formatting";
import { CommentActionMenu } from "./CommentActionMenu";

export type IssueCommentItem = NonNullable<
  GetIssueCommentsResponse["data"]
>["comments"][number];

export interface CommentItemProps {
  workspaceId: string;
  issueId: string;
  comment: IssueCommentItem;
}

export const CommentItem = ({
  workspaceId,
  issueId,
  comment,
}: CommentItemProps) => {
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        {comment.commentedBy ? (
          <UserIdentityCellWithoutEmail {...comment.commentedBy} size="sm" />
        ) : (
          <UserIdentityCellWithoutEmail
            firstName="Former"
            lastName="Member"
            size="sm"
          />
        )}

        <CommentActionMenu
          workspaceId={workspaceId}
          issueId={issueId}
          commentId={comment.id}
          commentContent={comment.content}
          commentedById={comment.commentedBy?.id ?? null}
        />
      </div>

      <p className="whitespace-pre-wrap wrap-anywhere text-sm">
        {comment.content}
      </p>

      <div>
        <Badge variant="secondary" title={formatDate(comment.createdAt)}>
          {formatRelativeTime(comment.createdAt)}
        </Badge>
      </div>
    </div>
  );
};
