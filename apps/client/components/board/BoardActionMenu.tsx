"use client";

import { useState, type ReactNode } from "react";
import { Edit, MoreHorizontal, Trash } from "lucide-react";
import type { BoardItem } from "@repo/shared/contracts/response/board";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { UpdateBoardForm } from "@/components/board/forms/UpdateBoardForm";
import { useDeleteBoard } from "@/hooks/board";
import { useWorkspacePermission } from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";

type ActiveDialog = "edit" | "delete" | null;

export interface BoardActionMenuProps {
  workspaceId: string;
  board: BoardItem;
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null>;
  menuLabel: string;
  icon: ReactNode;
  menuVariant?: "destructive";
}

export const BoardActionMenu = ({
  workspaceId,
  board,
}: BoardActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const canUpdateBoard = useWorkspacePermission(workspaceId, "board:update");
  const canDeleteBoard = useWorkspacePermission(workspaceId, "board:delete");

  const { mutate: deleteBoardMutation, isPending: isDeleting } =
    useDeleteBoard();

  if (!workspaceId || !board.id || (!canUpdateBoard && !canDeleteBoard)) {
    return null;
  }

  const formattedName = formatName(board.name);

  const actions: ActionConfig[] = [
    ...(canUpdateBoard
      ? [
          {
            id: "edit" as const,
            menuLabel: "Edit board",
            icon: <Edit />,
          },
        ]
      : []),
    ...(canDeleteBoard
      ? [
          {
            id: "delete" as const,
            menuLabel: "Delete board",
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
            <Button variant="ghost" size="icon-sm" aria-label="Board actions">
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

      {canUpdateBoard && (
        <UpdateBoardForm
          workspaceId={workspaceId}
          board={board}
          trigger={<span className="hidden" />}
          triggerIsNativeButton={false}
          open={activeDialog === "edit"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canDeleteBoard && (
        <ConfirmationDialog
          title="Delete board"
          confirmLabel="Delete Board"
          confirmingLabel="Deleting..."
          confirmVariant="destructive"
          isPending={isDeleting}
          trigger={<span className="hidden" />}
          open={activeDialog === "delete"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          onConfirm={(close) =>
            deleteBoardMutation(
              { workspaceId, boardId: board.id },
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
          {formattedName && (
            <span className="font-semibold text-foreground">
              {formattedName}
            </span>
          )}
          ? This action cannot be undone and will permanently remove all
          associated tasks and data.
        </ConfirmationDialog>
      )}
    </>
  );
};
