"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Edit } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/hooks/keys";
import { useWorkspacePermission } from "@/hooks/workspace";
import { updateComment } from "@/lib/actions/comment";
import { getFieldError } from "@/lib/utils/form";
import { isUnchanged } from "@/lib/utils/miscellaneous";

export interface CommentUpdateTarget {
  id: string;
  content: string;
}

export interface UpdateCommentFormProps {
  workspaceId: string;
  issueId: string;
  comment: CommentUpdateTarget;
  trigger?: React.ReactElement;
  triggerIsNativeButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const UpdateCommentForm = ({
  workspaceId,
  issueId,
  comment,
  trigger,
  triggerIsNativeButton = true,
  open: controlledOpen,
  onOpenChange,
}: UpdateCommentFormProps) => {
  const canUpdateComment = useWorkspacePermission(
    workspaceId,
    "comment:update",
  );
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const handleSuccess = useCallback(() => setOpen(false), [setOpen]);

  if (!canUpdateComment) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        nativeButton={triggerIsNativeButton}
        render={
          trigger ?? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Edit comment"
            >
              <Edit />
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <UpdateCommentFormBody
          workspaceId={workspaceId}
          issueId={issueId}
          comment={comment}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  );
};

const UpdateCommentFormBody = ({
  workspaceId,
  issueId,
  comment,
  onSuccess,
}: {
  workspaceId: string;
  issueId: string;
  comment: CommentUpdateTarget;
  onSuccess: () => void;
}) => {
  const queryClient = useQueryClient();
  const [state, formAction, isPending] = useActionState(updateComment, null);
  const [content, setContent] = useState(comment.content);

  const contentError = getFieldError(state?.errors ?? null, "content");
  const handled = useRef<number | undefined>(state?.submissionId);

  useEffect(() => {
    if (!state?.submissionId || state.submissionId === handled.current) return;
    handled.current = state.submissionId;

    if (state.success) {
      toast.add({
        description: state.message || "Comment updated successfully",
        type: "success",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.comments(workspaceId, issueId),
      });
      onSuccess();
    } else if (state.message && !state.errors) {
      toast.add({
        description: state.message,
        type: "error",
        priority: "high",
      });
    }
  }, [state, workspaceId, issueId, queryClient, onSuccess]);

  const trimmedContent = content.trim();
  const isClean = isUnchanged(
    { content: trimmedContent },
    { content: comment.content.trim() },
  );

  return (
    <form action={formAction} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Update your comment</DialogTitle>
      </DialogHeader>

      <input type="hidden" name="workspaceId" value={workspaceId} />
      <input type="hidden" name="commentId" value={comment.id} />

      <Field data-invalid={Boolean(contentError)}>
        <ScrollArea className="h-24 w-full rounded-2xl border border-transparent bg-input/50 transition-[color,box-shadow,background-color] has-[[data-slot=textarea]:focus-visible]:border-ring has-[[data-slot=textarea]:focus-visible]:ring-3 has-[[data-slot=textarea]:focus-visible]:ring-ring/30 has-[[data-slot=textarea][aria-invalid=true]]:border-destructive has-[[data-slot=textarea][aria-invalid=true]]:ring-3 has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=textarea][aria-invalid=true]]:border-destructive/50 dark:has-[[data-slot=textarea][aria-invalid=true]]:ring-destructive/40">
          <Textarea
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your comment..."
            disabled={isPending}
            aria-invalid={Boolean(contentError)}
            className="min-h-full w-full min-w-0 resize-none rounded-none border-0 bg-transparent wrap-anywhere focus-visible:border-transparent focus-visible:ring-0"
          />
        </ScrollArea>
        {contentError && <FieldError>{contentError}</FieldError>}
      </Field>

      <DialogFooter>
        <Button
          type="submit"
          className="w-full"
          disabled={isPending || !trimmedContent || isClean}
        >
          {isPending && <Spinner />}
          {isPending ? "Updating..." : "Update comment"}
        </Button>
      </DialogFooter>
    </form>
  );
};
