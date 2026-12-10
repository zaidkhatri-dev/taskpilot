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
import {
  IssueUpdateForm,
  type IssueUpdateTarget,
} from "@/components/issue/forms/UpdateIssueForm";
import { useMe } from "@/hooks/user";
import { useDeleteIssue } from "@/hooks/issue";
import { useWorkspacePermission } from "@/hooks/workspace";

type ActiveDialog = "edit" | "delete" | null;

export interface IssueActionMenuProps {
  workspaceId: string;
  issue: IssueUpdateTarget;
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null>;
  menuLabel: string;
  icon: ReactNode;
  menuVariant?: "destructive";
}

export const IssueActionMenu = ({
  workspaceId,
  issue,
}: IssueActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const { data: me } = useMe();
  const isCreator = Boolean(
    me?.id && issue.createdById && me.id === issue.createdById,
  );

  const canUpdateIssue =
    useWorkspacePermission(workspaceId, "issue:update") && isCreator;
  const canDeleteIssue =
    useWorkspacePermission(workspaceId, "issue:delete") && isCreator;

  const { mutate: deleteIssueMutation, isPending: isDeleting } =
    useDeleteIssue();

  if (!canUpdateIssue && !canDeleteIssue) return null;

  const actions: ActionConfig[] = [
    ...(canUpdateIssue
      ? [
          {
            id: "edit" as const,
            menuLabel: "Edit issue",
            icon: <Edit />,
          },
        ]
      : []),
    ...(canDeleteIssue
      ? [
          {
            id: "delete" as const,
            menuLabel: "Delete issue",
            icon: <Trash />,
            menuVariant: "destructive" as const,
          },
        ]
      : []),
  ];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Issue actions">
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

      {canUpdateIssue && (
        <IssueUpdateForm
          workspaceId={workspaceId}
          issue={issue}
          trigger={<span className="hidden" />}
          triggerIsNativeButton={false}
          open={activeDialog === "edit"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canDeleteIssue && (
        <ConfirmationDialog
          open={activeDialog === "delete"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          trigger={<span className="hidden" />}
          title="Delete issue"
          confirmLabel="Delete issue"
          confirmVariant="destructive"
          isPending={isDeleting}
          onConfirm={(close) => {
            deleteIssueMutation(
              { workspaceId, issueId: issue.id },
              {
                onSuccess: () => close(),
              },
            );
          }}
          isNativeButton={false}
        >
          Are you sure you want to delete &ldquo;{issue.title}&rdquo;? This
          action cannot be undone.
        </ConfirmationDialog>
      )}
    </div>
  );
};
