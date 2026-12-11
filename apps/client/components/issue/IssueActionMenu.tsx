"use client";

import { Fragment, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { Edit, MoreHorizontal, Trash, UserMinus, UserPlus } from "lucide-react";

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
  AssignIssueDialog,
  type AssignIssueTargetAssignee,
} from "@/components/issue/forms/AssignIssueDialog";
import {
  IssueUpdateForm,
  type IssueUpdateTarget,
} from "@/components/issue/forms/UpdateIssueForm";
import { useMe } from "@/hooks/user";
import {
  useAssignIssue,
  useDeleteIssue,
  useIssueAssignmentPermissions,
} from "@/hooks/issue";
import { useWorkspaceRole, useWorkspacePermission } from "@/hooks/workspace";
import { canModifyIssue } from "@repo/shared/utility/issue";
import { formatName } from "@/lib/utils/formatting";

type ActiveDialog = "assign" | "edit" | "delete" | null;

export interface IssueActionTarget extends IssueUpdateTarget {
  assignedTo?: AssignIssueTargetAssignee | null;
}

export interface IssueActionMenuProps {
  workspaceId: string;
  issue: IssueActionTarget;
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null> | "unassign";
  menuLabel: string;
  icon: ReactNode;
  menuVariant?: "destructive";
  closeOnClick?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export const IssueActionMenu = ({
  workspaceId,
  issue,
}: IssueActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  // All hooks run before any early return
  const { boardId } = useParams<{ boardId: string }>();
  const { data: me } = useMe();
  const role = useWorkspaceRole(workspaceId);
  const hasUpdatePermission = useWorkspacePermission(
    workspaceId,
    "issue:update",
  );
  const hasDeletePermission = useWorkspacePermission(
    workspaceId,
    "issue:delete",
  );
  const { canAssignSelf, canAssignOther, canUnassign } =
    useIssueAssignmentPermissions(workspaceId, issue);
  const { mutate: assignIssue, isPending: isAssigning } = useAssignIssue();
  const { mutate: deleteIssue, isPending: isDeleting } = useDeleteIssue();

  if (!role) return null;

  const meId = me?.id;
  const isCreator = Boolean(
    meId && issue.createdById && meId === issue.createdById,
  );

  const canUpdateIssue = hasUpdatePermission && canModifyIssue(role, isCreator);
  const canDeleteIssue = hasDeletePermission && canModifyIssue(role, isCreator);

  const actions: ActionConfig[] = [];

  if (canAssignOther) {
    // Can choose someone: open the picker
    actions.push({
      id: "assign",
      menuLabel: issue.assignedTo ? "Reassign issue" : "Assign issue",
      icon: <UserPlus />,
      closeOnClick: false,
      onSelect: () => setActiveDialog("assign"),
    });
  } else if (canAssignSelf && meId) {
    // Only option is yourself: skip the dialog
    actions.push({
      id: "assign",
      menuLabel: "Assign to me",
      icon: <UserPlus />,
      closeOnClick: true,
      disabled: isAssigning,
      onSelect: () =>
        assignIssue({
          workspaceId,
          boardId,
          issueId: issue.id,
          action: "assign",
          assignToId: meId,
        }),
    });
  }

  if (canUnassign) {
    actions.push({
      id: "unassign",
      menuLabel: "Unassign issue",
      icon: <UserMinus />,
      closeOnClick: true,
      disabled: isAssigning,
      onSelect: () =>
        assignIssue({
          workspaceId,
          boardId,
          issueId: issue.id,
          action: "unassign",
          assignToId: null,
        }),
    });
  }

  if (canUpdateIssue) {
    actions.push({
      id: "edit",
      menuLabel: "Edit issue",
      icon: <Edit />,
      closeOnClick: false,
      onSelect: () => setActiveDialog("edit"),
    });
  }

  if (canDeleteIssue) {
    actions.push({
      id: "delete",
      menuLabel: "Delete issue",
      icon: <Trash />,
      menuVariant: "destructive",
      closeOnClick: false,
      onSelect: () => setActiveDialog("delete"),
    });
  }

  if (actions.length === 0) return null;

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
            <Fragment key={action.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.menuVariant}
                closeOnClick={action.closeOnClick}
                disabled={action.disabled}
                onClick={action.onSelect}
              >
                {action.icon}
                {action.menuLabel}
              </DropdownMenuItem>
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {canAssignOther && (
        <AssignIssueDialog
          workspaceId={workspaceId}
          issueId={issue.id}
          currentAssignee={issue.assignedTo ?? null}
          canAssignSelf={canAssignSelf}
          canAssignOther={canAssignOther}
          open={activeDialog === "assign"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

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
            deleteIssue(
              { workspaceId, boardId, issueId: issue.id },
              { onSuccess: () => close() },
            );
          }}
          isNativeButton={false}
        >
          Are you sure you want to delete{" "}
          <span className="font-semibold text-foreground">
            {formatName(issue.title)}
          </span>
          ? This action cannot be undone.
        </ConfirmationDialog>
      )}
    </div>
  );
};
