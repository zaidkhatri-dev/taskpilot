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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/hooks/keys";
import { useWorkspacePermission } from "@/hooks/workspace";
import { updateSection } from "@/lib/actions/section";
import { formatName } from "@/lib/utils/formatting";
import { getFieldError } from "@/lib/utils/form";
import { isUnchanged } from "@/lib/utils/miscellaneous";

export interface UpdateSectionFormProps {
  workspaceId: string;
  boardId: string;
  section: { id: string; title: string };
  trigger?: React.ReactElement;
  triggerIsNativeButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const UpdateSectionForm = ({
  workspaceId,
  boardId,
  section,
  trigger,
  triggerIsNativeButton = true,
  open,
  onOpenChange,
}: UpdateSectionFormProps) => {
  const canUpdate = useWorkspacePermission(workspaceId, "section:update");
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const handleSuccess = useCallback(() => setIsOpen(false), [setIsOpen]);

  if (!canUpdate) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        nativeButton={triggerIsNativeButton}
        render={
          trigger ?? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Edit section"
            >
              <Edit />
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <UpdateSectionFormBody
          workspaceId={workspaceId}
          boardId={boardId}
          section={section}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  );
};

function UpdateSectionFormBody({
  workspaceId,
  boardId,
  section,
  onSuccess,
}: {
  workspaceId: string;
  boardId: string;
  section: { id: string; title: string };
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const [state, formAction, isPending] = useActionState(updateSection, null);

  const initialTitle = formatName(section.title);

  const [title, setTitle] = useState(initialTitle);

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

  const isClean = isUnchanged({ title: title.trim() }, { title: initialTitle });

  return (
    <form
      noValidate
      action={formAction}
      className="flex flex-col gap-6"
      onClick={(e) => e.stopPropagation()}
    >
      <input type="hidden" name="workspaceId" value={workspaceId} />
      <input type="hidden" name="sectionId" value={section.id} />

      <DialogHeader>
        <DialogTitle>Update your section</DialogTitle>
      </DialogHeader>
      <FieldGroup>
        <Field data-invalid={!!titleError}>
          <FieldLabel htmlFor={`section-title-${section.id}`}>
            Title*
          </FieldLabel>
          <Input
            type="text"
            id={`section-title-${section.id}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoComplete="off"
            aria-invalid={!!titleError}
            aria-describedby={
              titleError
                ? `section-title-${section.id}-error`
                : `section-title-${section.id}-desc`
            }
            name={title.trim() !== initialTitle ? "title" : undefined}
          />
          <div className="min-h-6">
            {titleError ? (
              <FieldError id={`section-title-${section.id}-error`}>
                {titleError}
              </FieldError>
            ) : (
              <FieldDescription id={`section-title-${section.id}-desc`}>
                Enter a title for your section
              </FieldDescription>
            )}
          </div>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button
          type="submit"
          className="w-full"
          disabled={isPending || isClean || !title.trim()}
        >
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? "Updating..." : "Update section"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default UpdateSectionForm;
