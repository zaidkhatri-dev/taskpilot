"use client";

import { Fragment, useState } from "react";
import { Edit, EllipsisVertical, Trash } from "lucide-react";
import {
  canDeleteComment,
  canUpdateComment,
} from "@repo/shared/utility/comment";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { UpdateCommentForm } from "@/components/comments/forms/UpdateCommentForm";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteComment } from "@/hooks/comment";
import { useMe } from "@/hooks/user";
import { useWorkspacePermission, useWorkspaceRole } from "@/hooks/workspace";

type ActiveDialog = "edit" | "delete" | null;

export interface CommentActionMenuProps {
  workspaceId: string;
  issueId: string;
  commentId: string;
  commentContent: string;
  commentedById: string | null;
}

export const CommentActionMenu = ({
  workspaceId,
  issueId,
  commentId,
  commentContent,
  commentedById,
}: CommentActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const { data: me } = useMe();
  const role = useWorkspaceRole(workspaceId);
  const hasUpdatePermission = useWorkspacePermission(
    workspaceId,
    "comment:update",
  );
  const hasDeletePermission = useWorkspacePermission(
    workspaceId,
    "comment:delete",
  );
  const { mutate: deleteComment, isPending: isDeleting } = useDeleteComment();

  if (!role || !me?.id) return null;

  const canUpdate =
    hasUpdatePermission && canUpdateComment(commentedById, me.id);
  const canDelete =
    hasDeletePermission && canDeleteComment(commentedById, me.id, role);

  if (!canUpdate && !canDelete) return null;

  const actions = [
    ...(canUpdate
      ? [
          {
            id: "edit",
            label: "Edit",
            icon: <Edit />,
            variant: undefined,
            closeOnClick: false,
            onSelect: () => setActiveDialog("edit"),
          },
        ]
      : []),
    ...(canDelete
      ? [
          {
            id: "delete",
            label: "Delete",
            icon: <Trash />,
            variant: "destructive" as const,
            closeOnClick: false,
            onSelect: () => setActiveDialog("delete"),
          },
        ]
      : []),
  ];

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Comment actions"
            >
              <EllipsisVertical />
            </Button>
          }
        />

        <DropdownMenuContent align="end">
          {actions.map((action, index) => (
            <Fragment key={action.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.variant}
                closeOnClick={action.closeOnClick}
                onClick={action.onSelect}
              >
                {action.icon}
                {action.label}
              </DropdownMenuItem>
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {canUpdate && (
        <UpdateCommentForm
          workspaceId={workspaceId}
          issueId={issueId}
          comment={{ id: commentId, content: commentContent }}
          trigger={<span className="hidden" />}
          triggerIsNativeButton={false}
          open={activeDialog === "edit"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canDelete && (
        <ConfirmationDialog
          open={activeDialog === "delete"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          trigger={<span className="hidden" />}
          title="Delete comment"
          confirmLabel="Delete comment"
          confirmVariant="destructive"
          isPending={isDeleting}
          onConfirm={(close) => {
            deleteComment(
              { workspaceId, issueId, commentId },
              { onSuccess: () => close() },
            );
          }}
          isNativeButton={false}
        >
          Are you sure you want to delete this comment? This action cannot be
          undone.
        </ConfirmationDialog>
      )}
    </div>
  );
};
