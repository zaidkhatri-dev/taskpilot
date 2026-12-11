"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/hooks/keys";
import { useWorkspacePermission } from "@/hooks/workspace";
import { addComment } from "@/lib/actions/comment";
import { getFieldError } from "@/lib/utils/form";

export interface AddCommentFormProps {
  workspaceId: string;
  issueId: string;
}

export const AddCommentForm = ({
  workspaceId,
  issueId,
}: AddCommentFormProps) => {
  const canCreateComment = useWorkspacePermission(
    workspaceId,
    "comment:create",
  );
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [state, formAction, isPending] = useActionState(
    async (
      prevState: Awaited<ReturnType<typeof addComment>> | null,
      formData: FormData,
    ) => {
      const result = await addComment(prevState, formData);
      if (result.success) {
        setContent("");
      }
      return result;
    },
    null,
  );

  const contentError = getFieldError(state?.errors ?? null, "content");
  const handled = useRef<number | undefined>(state?.submissionId);

  useEffect(() => {
    if (!state?.submissionId || state.submissionId === handled.current) return;
    handled.current = state.submissionId;

    if (state.success) {
      toast.add({
        description: state.message || "Comment added successfully",
        type: "success",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.comments(workspaceId, issueId),
      });
    } else if (state.message && !state.errors) {
      toast.add({
        description: state.message,
        type: "error",
        priority: "high",
      });
    }
  }, [state, workspaceId, issueId, queryClient]);

  if (!canCreateComment) {
    return null;
  }

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="workspaceId" value={workspaceId} />
      <input type="hidden" name="issueId" value={issueId} />

      <Field data-invalid={Boolean(contentError)}>
        <ScrollArea className="h-20 w-full rounded-2xl border border-transparent bg-input/50 transition-[color,box-shadow,background-color] has-[[data-slot=textarea]:focus-visible]:border-ring has-[[data-slot=textarea]:focus-visible]:ring-3 has-[[data-slot=textarea]:focus-visible]:ring-ring/30 has-[[data-slot=textarea][aria-invalid=true]]:border-destructive has-[[data-slot=textarea][aria-invalid=true]]:ring-3 has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=textarea][aria-invalid=true]]:border-destructive/50 dark:has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/40">
          <Textarea
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            disabled={isPending}
            aria-invalid={Boolean(contentError)}
            className="min-h-full w-full min-w-0 resize-none rounded-none border-0 bg-transparent wrap-anywhere focus-visible:border-transparent focus-visible:ring-0"
          />
        </ScrollArea>
        {contentError && <FieldError>{contentError}</FieldError>}
      </Field>

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isPending || !content.trim()}>
          {isPending && <Spinner className="size-3.5" />}
          {isPending ? "Adding..." : "Comment"}
        </Button>
      </div>
    </form>
  );
};
