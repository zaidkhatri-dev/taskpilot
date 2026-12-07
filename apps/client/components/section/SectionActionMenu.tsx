"use client";

import { useState, type ReactNode } from "react";
import { Edit, MoreHorizontal, Trash } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { UpdateSectionForm } from "@/components/section/forms/UpdateSectionForm";
import { useDeleteSection } from "@/hooks/section";
import { useWorkspacePermission } from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";

type ActiveDialog = "edit" | "delete" | null;

export interface SectionActionMenuProps {
  workspaceId: string;
  boardId: string;
  section: { id: string; title: string };
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null>;
  menuLabel: string;
  icon: ReactNode;
  menuVariant?: "destructive";
}

export const SectionActionMenu = ({
  workspaceId,
  boardId,
  section,
}: SectionActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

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

  if (!canUpdateSection && !canDeleteSection) return null;

  const formattedTitle = formatName(section.title);

  const actions: ActionConfig[] = [
    ...(canUpdateSection
      ? [
          {
            id: "edit" as const,
            menuLabel: "Edit section",
            icon: <Edit />,
          },
        ]
      : []),
    ...(canDeleteSection
      ? [
          {
            id: "delete" as const,
            menuLabel: "Delete section",
            icon: <Trash />,
            menuVariant: "destructive" as const,
          },
        ]
      : []),
  ];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Section actions">
              <MoreHorizontal />
            </Button>
          }
        />

        <DropdownMenuContent align="end">
          {actions.map((action, index) => (
            <div key={action.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.menuVariant}
                closeOnClick={false}
                onClick={() => setActiveDialog(action.id)}
              >
                {action.icon}
                {action.menuLabel}
              </DropdownMenuItem>
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {canUpdateSection && (
        <UpdateSectionForm
          workspaceId={workspaceId}
          boardId={boardId}
          section={section}
          trigger={<span className="hidden" />}
          triggerIsNativeButton={false}
          open={activeDialog === "edit"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canDeleteSection && (
        <ConfirmationDialog
          title="Delete section"
          confirmLabel="Delete Section"
          confirmingLabel="Deleting..."
          confirmVariant="destructive"
          isPending={isDeleting}
          trigger={<span className="hidden" />}
          open={activeDialog === "delete"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          onConfirm={(close) =>
            deleteSectionMutation(
              { workspaceId, boardId, sectionId: section.id },
              {
                onSuccess: () => {
                  close();
                },
              },
            )
          }
          isNativeButton={false}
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
    </>
  );
};
