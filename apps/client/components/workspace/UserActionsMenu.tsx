"use client";

import { useState, type ReactNode } from "react";
import {
  MoreHorizontal,
  UserMinus,
  ArrowUp,
  ArrowDown,
  UserKey,
} from "lucide-react";
import type { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import {
  useRemoveWorkspaceUser,
  useChangeWorkspaceUserRole,
  useTransferWorkspaceOwnership,
  useWorkspacePermission,
} from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";
import {
  isRoleChangeValid,
  canTransferOwnershipTo,
} from "@/lib/utils/workspace";

type ActiveDialog = "remove" | "changeRole" | "transfer" | null;

export interface UserActionsMenuProps {
  workspaceId: string;
  userId: string;
  firstName: string;
  lastName: string;
  currentRole: WorkspaceMembershipRoles;
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null>;
  menuLabel: string;
  mobileLabel: string;
  icon: ReactNode;
  variant: "destructive" | "outline";
  menuVariant?: "destructive";
}

export const UserActionsMenu = ({
  workspaceId,
  userId,
  firstName,
  lastName,
  currentRole,
}: UserActionsMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const canChangeRole = useWorkspacePermission(workspaceId, "user:change-role");
  const canTransfer = useWorkspacePermission(workspaceId, "workspace:transfer");

  const { mutate: removeUser, isPending: isRemoving } =
    useRemoveWorkspaceUser();
  const { mutate: changeRole, isPending: isChangingRole } =
    useChangeWorkspaceUserRole();
  const { mutate: transferOwnership, isPending: isTransferring } =
    useTransferWorkspaceOwnership();

  const targetRole: "admin" | "member" =
    currentRole === "admin" ? "member" : "admin";
  const isPromotion = targetRole === "admin";
  const changeRoleLabel = isPromotion
    ? "Promote to Admin"
    : "Demote to Member";

  const canChangeRoleForUser =
    canChangeRole && isRoleChangeValid(currentRole, targetRole);
  const canTransferToUser = canTransfer && canTransferOwnershipTo(currentRole);

  const fullName = `${formatName(firstName)} ${formatName(lastName)}`.trim();

  const actions: ActionConfig[] = [
    {
      id: "remove",
      menuLabel: "Remove user",
      mobileLabel: "Remove",
      icon: <UserMinus />,
      variant: "destructive",
      menuVariant: "destructive",
    },
    ...(canChangeRoleForUser
      ? [
          {
            id: "changeRole" as const,
            menuLabel: changeRoleLabel,
            mobileLabel: isPromotion ? "Promote" : "Demote",
            icon: isPromotion ? <ArrowUp /> : <ArrowDown />,
            variant: "outline" as const,
          },
        ]
      : []),
    ...(canTransferToUser
      ? [
          {
            id: "transfer" as const,
            menuLabel: "Transfer ownership",
            mobileLabel: "Transfer Ownership",
            icon: <UserKey />,
            variant: "outline" as const,
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Desktop dropdown (md+) */}
      <div className="hidden md:flex md:justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon-sm" aria-label="User actions">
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
      </div>

      {/* Mobile inline buttons (< md) */}
      <div className="flex flex-wrap items-center gap-2 md:hidden">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant={action.variant}
            size="sm"
            onClick={() => setActiveDialog(action.id)}
          >
            {action.icon}
            {action.mobileLabel}
          </Button>
        ))}
      </div>

      {/* Dialogs rendered outside the dropdown tree */}
      <ConfirmationDialog
        title="Remove user?"
        confirmLabel="Remove user"
        confirmingLabel="Removing..."
        isPending={isRemoving}
        trigger={<span className="hidden" />}
        open={activeDialog === "remove"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        onConfirm={(close) =>
          removeUser({ workspaceId, userId }, { onSuccess: close })
        }
        isNativeButton={false}
      >
        Remove{" "}
        <span className="font-medium text-foreground">
          {fullName || "this user"}
        </span>{" "}
        from this workspace?
      </ConfirmationDialog>

      {canChangeRoleForUser && (
        <ConfirmationDialog
          title={`${isPromotion ? "Promote" : "Demote"} user?`}
          confirmLabel={isPromotion ? "Promote" : "Demote"}
          confirmingLabel="Updating role..."
          confirmVariant="default"
          isPending={isChangingRole}
          trigger={<span className="hidden" />}
          open={activeDialog === "changeRole"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          onConfirm={(close) =>
            changeRole(
              { workspaceId, userId, role: targetRole },
              { onSuccess: close },
            )
          }
          isNativeButton={false}
        >
          This will change{" "}
          <span className="font-medium text-foreground">
            {fullName || "this user"}
          </span>
          &apos;s role to{" "}
          <span className="font-medium text-foreground">
            {formatName(targetRole)}
          </span>
          .
        </ConfirmationDialog>
      )}

      {canTransferToUser && (
        <ConfirmationDialog
          title="Transfer workspace ownership?"
          confirmLabel="Transfer ownership"
          confirmingLabel="Transferring..."
          confirmVariant="default"
          isPending={isTransferring}
          trigger={<span className="hidden" />}
          open={activeDialog === "transfer"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          onConfirm={(close) =>
            transferOwnership({ workspaceId, userId }, { onSuccess: close })
          }
          isNativeButton={false}
        >
          Transfer ownership to{" "}
          <span className="font-medium text-foreground">
            {fullName || "this user"}
          </span>
          ? They will become the workspace owner.
        </ConfirmationDialog>
      )}
    </>
  );
};
