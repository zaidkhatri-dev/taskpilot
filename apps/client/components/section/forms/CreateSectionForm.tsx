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
import { Spinner } from "@/components/ui/spinner";
import { getFieldError } from "@/lib/utils/form";
import { Plus } from "lucide-react";
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createSection } from "@/lib/actions/section";
import { toast } from "@/components/ui/toast";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import { useWorkspacePermission } from "@/hooks/workspace";

interface CreateSectionFormProps {
  workspaceId: string;
  boardId: string;
  trigger?: React.ReactElement;
  triggerIsNativeButton?: boolean;
}

export const CreateSectionForm = ({
  workspaceId,
  boardId,
  trigger,
  triggerIsNativeButton = true,
}: CreateSectionFormProps) => {
  const canCreateSection = useWorkspacePermission(
    workspaceId,
    "section:create",
  );
  const [open, setOpen] = useState(false);

  const handleSuccess = useCallback(() => setOpen(false), []);

  if (!canCreateSection) {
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
              Create Section
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <CreateSectionFormBody
          workspaceId={workspaceId}
          boardId={boardId}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  );
};

function CreateSectionFormBody({
  workspaceId,
  boardId,
  onSuccess,
}: {
  workspaceId: string;
  boardId: string;
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const [state, formAction, isPending] = useActionState(createSection, null);

  const titleError = getFieldError(state?.errors ?? null, "title");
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
      <input type="hidden" name="boardId" value={boardId} />

      <DialogHeader>
        <DialogTitle>Create a new Section</DialogTitle>
      </DialogHeader>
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
                Enter a title for your section
              </FieldDescription>
            )}
          </div>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? "Creating..." : "Create section"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default CreateSectionForm;
