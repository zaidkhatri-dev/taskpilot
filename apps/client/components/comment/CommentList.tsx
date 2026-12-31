"use client";

import { useEffect, useRef } from "react";
import { notFound } from "next/navigation";
import { CommentListSkeleton } from "@/components/comment/skeletons/CommentListSkeleton";
import { ApiError } from "@/lib/utils/network";
import { Spinner } from "@/components/ui/spinner";
import { useIssueComments } from "@/hooks/comment";
import { CommentItem } from "./CommentItem";

export interface CommentListProps {
  workspaceId: string;
  issueId: string;
}

export function CommentList({ workspaceId, issueId }: CommentListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isPending,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useIssueComments(workspaceId, issueId);

  if (isError && !data) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const scrollRoot = sentinel.closest('[data-slot="scroll-area-viewport"]');

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      {
        root: scrollRoot,
        threshold: 0.1,
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isPending) {
    return <CommentListSkeleton />;
  }

  const comments = data?.pages.flatMap((page) => page.comments) ?? [];

  if (comments.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        No comments yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          workspaceId={workspaceId}
          issueId={issueId}
          comment={comment}
        />
      ))}

      <div ref={sentinelRef} className="h-1" />

      {isFetchingNextPage && (
        <div className="flex justify-center py-2">
          <Spinner className="size-4" />
        </div>
      )}
    </div>
  );
}
