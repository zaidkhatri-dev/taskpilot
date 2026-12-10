"use client";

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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/hooks/keys";
import { useWorkspacePermission } from "@/hooks/workspace";
import { createIssue } from "@/lib/actions/issue";
import { getFieldError } from "@/lib/utils/form";
import type { WorkspaceAllUsers } from "@repo/shared/contracts/response/workspace";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AssigneeField } from "./AssigneeField";
import { DeadlineField } from "./DeadlineField";

interface CreateIssueFormProps {
  workspaceId: string;
  boardId: string;
  sectionId: string;
  trigger?: React.ReactElement;
  triggerIsNativeButton?: boolean;
}

export const CreateIssueForm = ({
  workspaceId,
  boardId,
  sectionId,
  trigger,
  triggerIsNativeButton = true,
}: CreateIssueFormProps) => {
  const canCreateIssue = useWorkspacePermission(workspaceId, "issue:create");
  const [open, setOpen] = useState(false);

  const handleSuccess = useCallback(() => setOpen(false), []);

  if (!canCreateIssue) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        nativeButton={triggerIsNativeButton}
        render={
          trigger ?? (
            <Button size="lg">
              <Plus data-icon="inline-start" />
              Create Issue
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <CreateIssueFormBody
          workspaceId={workspaceId}
          boardId={boardId}
          sectionId={sectionId}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  );
};

interface CreateIssueFormBodyProps {
  workspaceId: string;
  boardId: string;
  sectionId: string;
  onSuccess: () => void;
}

const CreateIssueFormBody = ({
  workspaceId,
  boardId,
  sectionId,
  onSuccess,
}: CreateIssueFormBodyProps) => {
  const queryClient = useQueryClient();
  const [state, formAction, isPending] = useActionState(createIssue, null);

  const [deadline, setDeadline] = useState<Date | undefined>(undefined);
  const [selectedUser, setSelectedUser] = useState<WorkspaceAllUsers | null>(
    null,
  );

  const titleError = getFieldError(state?.errors ?? null, "title");
  const descriptionError = getFieldError(state?.errors ?? null, "description");
  const deadlineError = getFieldError(state?.errors ?? null, "deadline");
  const assignedToError = getFieldError(state?.errors ?? null, "assignedToId");

  const handled = useRef<number | undefined>(state?.submissionId);

  useEffect(() => {
    if (
      !state ||
      state.errors?.length ||
      state.submissionId === handled.current
    )
      return;
    handled.current = state.submissionId;

    if (state.success) {
      onSuccess();

      toast.add({
        description: state.message,
        type: "success",
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });
    } else {
      toast.add({
        description: state.message,
        type: "error",
        priority: "high",
      });
    }
  }, [state, onSuccess, queryClient, workspaceId, boardId]);

  return (
    <form noValidate action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="workspaceId" value={workspaceId} />
      <input type="hidden" name="sectionId" value={sectionId} />
      <input
        type="hidden"
        name="deadline"
        value={deadline ? format(deadline, "yyyy-MM-dd") : ""}
      />
      <input
        type="hidden"
        name="assignedToId"
        value={selectedUser?.userId ?? ""}
      />

      <DialogHeader>
        <DialogTitle>Create a new Issue</DialogTitle>
      </DialogHeader>

      <ScrollArea className="max-h-[60vh] -mr-4 pr-4">
        <FieldGroup>
          <Field data-invalid={!!titleError}>
            <FieldLabel htmlFor="title">Title*</FieldLabel>
            <Input
              type="text"
              id="title"
              name="title"
              required
              autoComplete="off"
              defaultValue={
                state?.values?.title ? String(state.values.title) : ""
              }
              aria-invalid={!!titleError}
              aria-describedby={titleError ? "title-error" : "title-desc"}
            />
            <div className="min-h-6">
              {titleError ? (
                <FieldError id="title-error">{titleError}</FieldError>
              ) : (
                <FieldDescription id="title-desc">
                  Enter a title for your issue
                </FieldDescription>
              )}
            </div>
          </Field>

          <Field data-invalid={!!descriptionError}>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <Input
              type="text"
              id="description"
              name="description"
              autoComplete="off"
              defaultValue={
                state?.values?.description
                  ? String(state.values.description)
                  : ""
              }
              aria-invalid={!!descriptionError}
              aria-describedby={
                descriptionError ? "description-error" : "description-desc"
              }
            />
            <div className="min-h-6">
              {descriptionError ? (
                <FieldError id="description-error">
                  {descriptionError}
                </FieldError>
              ) : (
                <FieldDescription id="description-desc">
                  Enter a description for your issue
                </FieldDescription>
              )}
            </div>
          </Field>

          <DeadlineField
            value={deadline}
            onChange={setDeadline}
            error={deadlineError}
          />

          <AssigneeField
            workspaceId={workspaceId}
            value={selectedUser}
            onChange={setSelectedUser}
            error={assignedToError}
          />
        </FieldGroup>
      </ScrollArea>

      <DialogFooter>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? "Creating..." : "Create"}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default CreateIssueForm;
