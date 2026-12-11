"use client";

import Link from "next/link";
import { ArrowLeft, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { UpdateWorkspaceForm } from "@/components/workspace/forms/UpdateWorkspaceForm";
import { InvitationDialog } from "@/components/workspace/InvitationDialog";
import { UsersList } from "@/components/workspace/UsersList";
import { WorkspaceSettingsSkeleton } from "@/components/workspace/skeletons/WorkspaceSettingsSkeleton";
import {
  useDeleteWorkspace,
  useWorkspacePermission,
  useWorkspaces,
} from "@/hooks/workspace";
import { formatName } from "@/lib/utils/formatting";

export interface WorkspaceSettingsProps {
  workspaceId: string;
}

export const WorkspaceSettings = ({ workspaceId }: WorkspaceSettingsProps) => {
  const { data: workspaces, isPending, isError, error } = useWorkspaces();
  const { mutate, isPending: isDeleting } = useDeleteWorkspace();
  const canDeleteWorkspace = useWorkspacePermission(
    workspaceId,
    "workspace:delete",
  );

  if (isError && !workspaces) throw error;

  if (isPending) {
    return <WorkspaceSettingsSkeleton />;
  }

  const workspace = workspaces?.find((item) => item.id === workspaceId);
  const name = workspace ? formatName(workspace.name) : null;

  if (!name) return null;

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            aria-label="Back to workspace"
            render={
              <Link href={`/w/${workspaceId}`} className="cursor-default" />
            }
          >
            <ArrowLeft data-icon="inline-start" />
          </Button>
          <h1 className="min-w-0 truncate text-2xl font-semibold tracking-tight text-foreground">
            {name}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <UpdateWorkspaceForm workspaceId={workspaceId} />
          {canDeleteWorkspace && (
            <ConfirmationDialog
              title="Delete workspace"
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete workspace"
                  disabled={isDeleting}
                >
                  <Trash className="size-4" />
                </Button>
              }
              confirmLabel="Delete Workspace"
              confirmingLabel="Deleting..."
              confirmVariant="destructive"
              isPending={isDeleting}
              onConfirm={(close) =>
                mutate(workspaceId, {
                  onSuccess: () => {
                    close();
                  },
                })
              }
            >
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">{name}</span>?
              This action cannot be undone and will permanently remove all
              associated boards, tasks, and data.
            </ConfirmationDialog>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-foreground">Users</h2>
          <InvitationDialog workspaceId={workspaceId} />
        </div>
        <UsersList workspaceId={workspaceId} />
      </div>
    </div>
  );
};
