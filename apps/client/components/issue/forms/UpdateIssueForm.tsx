"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Edit } from "lucide-react";
import { useParams } from "next/navigation";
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DescriptionField } from "@/components/common/DescriptionField";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { DeadlineField } from "@/components/issue/forms/DeadlineField";
import { useIssue } from "@/hooks/issue";
import { queryKeys } from "@/hooks/keys";
import { updateIssue } from "@/lib/actions/issue";
import { getFieldError } from "@/lib/utils/form";
import { format, parseISO } from "date-fns";

export interface IssueUpdateTarget {
  id: string;
  title: string;
  description?: string | null;
  deadline: string | null;
  createdById?: string | null;
}

export interface IssueUpdateFormProps {
  workspaceId: string;
  issue: IssueUpdateTarget;
  trigger?: React.ReactElement;
  triggerIsNativeButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const IssueUpdateForm = ({
  workspaceId,
  issue,
  trigger,
  triggerIsNativeButton = true,
  open: controlledOpen,
  onOpenChange,
}: IssueUpdateFormProps) => {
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
              aria-label="Edit issue"
            >
              <Edit />
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <IssueUpdateFormBody
          workspaceId={workspaceId}
          issue={issue}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  );
};

const IssueUpdateFormBody = ({
  workspaceId,
  issue,
  onSuccess,
}: {
  workspaceId: string;
  issue: IssueUpdateTarget;
  onSuccess: () => void;
}) => {
  const { boardId } = useParams<{ boardId: string }>();
  const queryClient = useQueryClient();
  const [state, formAction, isPending] = useActionState(updateIssue, null);

  const { data: issueDetails } = useIssue(
    workspaceId,
    issue.id,
    issue.description === undefined,
  );

  const initialTitle = issue.title;
  const initialDescription =
    issue.description ?? issueDetails?.description ?? "";
  const initialDeadline = issue.deadline ? parseISO(issue.deadline) : undefined;

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [deadline, setDeadline] = useState<Date | undefined>(initialDeadline);
  const hasEditedDescription = useRef(false);

  useEffect(() => {
    if (
      !hasEditedDescription.current &&
      issue.description === undefined &&
      issueDetails?.description !== undefined
    ) {
      setDescription(issueDetails.description ?? "");
    }
  }, [issue.description, issueDetails?.description]);

  const titleError = getFieldError(state?.errors ?? null, "title");
  const descriptionError = getFieldError(state?.errors ?? null, "description");
  const deadlineError = getFieldError(state?.errors ?? null, "deadline");
  const handled = useRef<number | undefined>(state?.submissionId);

  useEffect(() => {
    if (!state?.submissionId || state.submissionId === handled.current) return;
    handled.current = state.submissionId;

    if (state.success) {
      toast.add({
        description: state.message || "Issue updated successfully",
        type: "success",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.scope(workspaceId, issue.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });
      onSuccess();
    } else if (state.message && !state.errors) {
      toast.add({
        description: state.message,
        type: "error",
      });
    }
  }, [state, queryClient, workspaceId, boardId, issue.id, onSuccess]);

  const initialDeadlineDate = initialDeadline
    ? format(initialDeadline, "yyyy-MM-dd")
    : "";
  const currentDeadlineDate = deadline ? format(deadline, "yyyy-MM-dd") : "";

  const isTitleUnchanged = title.trim() === initialTitle.trim();
  const isDescriptionUnchanged =
    description.trim() === initialDescription.trim();
  const isDeadlineUnchanged = currentDeadlineDate === initialDeadlineDate;

  const isClean =
    isTitleUnchanged && isDescriptionUnchanged && isDeadlineUnchanged;

  return (
    <form action={formAction}>
      <DialogHeader className="mb-4">
        <DialogTitle>Update your issue</DialogTitle>
      </DialogHeader>

      <input type="hidden" name="workspaceId" value={workspaceId} />
      <input type="hidden" name="issueId" value={issue.id} />
      <input
        type="hidden"
        name={isDeadlineUnchanged ? undefined : "deadline"}
        value={currentDeadlineDate}
      />

      <FieldGroup>
        <Field data-invalid={!!titleError}>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input
            id="title"
            name={isTitleUnchanged ? undefined : "title"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Issue title"
            aria-invalid={!!titleError}
            aria-describedby={titleError ? "title-error" : "title-desc"}
          />
          <div className="min-h-6">
            {titleError ? (
              <FieldError id="title-error">{titleError}</FieldError>
            ) : (
              <FieldDescription id="title-desc">
                Short summary of the issue
              </FieldDescription>
            )}
          </div>
        </Field>

        <DescriptionField
          id="description"
          name={isDescriptionUnchanged ? undefined : "description"}
          value={description}
          onChange={(e) => {
            hasEditedDescription.current = true;
            setDescription(e.target.value);
          }}
          placeholder="Add more details..."
          error={descriptionError}
          helperText="Optional details for this issue"
        />

        <DeadlineField
          value={deadline}
          onChange={setDeadline}
          error={deadlineError}
        />
      </FieldGroup>

      <DialogFooter className="mt-4">
        <Button
          type="submit"
          className="w-full"
          disabled={isPending || isClean || title.trim().length === 0}
        >
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? "Updating..." : "Update issue"}
        </Button>
      </DialogFooter>
    </form>
  );
};
