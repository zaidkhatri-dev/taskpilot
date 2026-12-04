"use client";

import type { Board } from "@repo/contracts/response/board";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripHorizontal, Trash } from "lucide-react";
import { IssueCard } from "@/components/issue/IssueCard";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useDeleteSection } from "@/hooks/section";
import { useWorkspacePermission } from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";
import { cn } from "cn";
import { UpdateSectionForm } from "@/components/section/forms/UpdateSectionForm";

type Section = Board["sections"][number];

export interface SectionCardProps {
  section: Section;
  index: number;
  workspaceId: string;
}

export const SectionCard = ({
  section,
  index,
  workspaceId,
}: SectionCardProps) => {
  const canUpdateSection = useWorkspacePermission(
    workspaceId,
    "section:update",
  );
  const canDeleteSection = useWorkspacePermission(
    workspaceId,
    "section:delete",
  );
  const { mutate: deleteSectionMutation, isPending: isDeleting } =
    useDeleteSection();
  const { ref, handleRef, isDragging } = useSortable({
    id: section.id,
    index,
    disabled: !canUpdateSection,
  });
  const formattedTitle = formatName(section.title);

  return (
    <div
      ref={ref}
      className={cn(
        "flex w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-3 transition-shadow",
        isDragging && "opacity-60 shadow-lg ring-2 ring-primary/30",
      )}
    >
      {canUpdateSection && (
        <button
          ref={handleRef}
          type="button"
          aria-label="Drag section"
          className="flex w-full cursor-grab items-center justify-center rounded-md py-0.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground active:cursor-grabbing"
        >
          <GripHorizontal className="size-4" />
        </button>
      )}

      {/* Section header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            {formattedTitle}
          </span>
          <span className="text-xs text-muted-foreground">
            {section.issues.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <UpdateSectionForm
            workspaceId={workspaceId}
            section={{ id: section.id, title: section.title }}
          />
          {canDeleteSection && (
            <ConfirmationDialog
              title="Delete section"
              confirmLabel="Delete Section"
              confirmingLabel="Deleting..."
              confirmVariant="destructive"
              isPending={isDeleting}
              onConfirm={(close) =>
                deleteSectionMutation(
                  { workspaceId, sectionId: section.id },
                  {
                    onSuccess: () => {
                      close();
                    },
                  },
                )
              }
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete section"
                  disabled={isDeleting}
                >
                  <Trash />
                </Button>
              }
            >
              Are you sure you want to delete{" "}
              {formattedTitle && (
                <span className="font-semibold text-foreground">
                  {formattedTitle}
                </span>
              )}
              ? This action cannot be undone and will permanently remove all
              associated issues.
            </ConfirmationDialog>
          )}
        </div>
      </div>

      {/* Issue cards */}
      <div className="flex flex-col gap-2">
        {section.issues.length > 0 ? (
          section.issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        ) : (
          <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
            No issues
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionCard;
