"use client";

import { RoleBadge } from "@/components/workspace/RoleBadge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { SettingsListSkeleton } from "@/components/workspace/skeletons/SettingsListSkeleton";
import {
  useLeaveWorkspace,
  useWorkspacePermission,
  useWorkspaces,
} from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";

interface LeaveWorkspaceButtonProps {
  workspaceId: string;
  workspaceName: string;
}

const LeaveWorkspaceButton = ({
  workspaceId,
  workspaceName,
}: LeaveWorkspaceButtonProps) => {
  const canLeave = useWorkspacePermission(workspaceId, "workspace:leave");
  const { mutate: leave, isPending } = useLeaveWorkspace();

  return (
    <ConfirmationDialog
      title="Leave workspace"
      trigger={
        <Button variant="destructive" size="sm" disabled={!canLeave}>
          Leave
        </Button>
      }
      confirmLabel="Leave Workspace"
      confirmingLabel="Leaving..."
      confirmVariant="destructive"
      isPending={isPending}
      onConfirm={(close) => leave(workspaceId, { onSuccess: close })}
    >
      Are you sure you want to leave{" "}
      <span className="font-semibold text-foreground">{workspaceName}</span>?
      You will lose access to all its boards and tasks.
    </ConfirmationDialog>
  );
};

export const MembershipsList = () => {
  const { data: workspaces, isPending, isError, error } = useWorkspaces();

  if (isError && !workspaces) {
    throw error;
  }

  return (
    <div className="divide-y rounded-md border">
      {isPending ? (
        <SettingsListSkeleton variant="memberships" />
      ) : workspaces && workspaces.length > 0 ? (
        workspaces.map((workspace) => (
          <div
            key={workspace.id}
            className="flex gap-3 px-4 py-3 items-center justify-between"
          >
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate font-medium">
                {formatName(workspace.name)}
              </p>
              <RoleBadge role={workspace.role} />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <LeaveWorkspaceButton
                workspaceId={workspace.id}
                workspaceName={formatName(workspace.name)}
              />
            </div>
          </div>
        ))
      ) : (
        <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
          No workspaces found.
        </div>
      )}
    </div>
  );
};
