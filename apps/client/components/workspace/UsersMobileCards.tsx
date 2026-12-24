import { Card, CardContent } from "@/components/ui/card";
import { RoleBadge } from "@/components/workspace/RoleBadge";
import { UserActionsMenu } from "@/components/workspace/UserActionsMenu";
import { UserIdentityCell } from "@/components/workspace/UserIdentityCell";
import { UsersCardsSkeleton } from "@/components/workspace/skeletons/UsersListSkeleton";
import { formatDate } from "@/lib/utils/formatting";
import type { useWorkspaceUsers } from "@/hooks/workspace";

type WorkspaceUserItem = NonNullable<
  ReturnType<typeof useWorkspaceUsers>["data"]
>["users"][number];

export interface UsersMobileCardsProps {
  workspaceId: string;
  users: WorkspaceUserItem[];
  status: "accepted" | "pending";
  isPending: boolean;
  emptyMessage: string;
}

export function UsersMobileCards({
  workspaceId,
  users,
  status,
  isPending,
  emptyMessage,
}: UsersMobileCardsProps) {
  const showActions = status === "accepted";

  return (
    <div className="flex flex-col gap-3 md:hidden">
      {isPending ? (
        <UsersCardsSkeleton />
      ) : users.length > 0 ? (
        users.map((user, i) => {
          const displayDate = showActions
            ? formatDate(user.joinedOn)
            : formatDate(user.invitedOn);

          return (
            <Card key={`${user.email}-${i}`} size="sm">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <UserIdentityCell
                    firstName={user.firstName}
                    lastName={user.lastName}
                    email={user.email}
                    avatarId={user.avatarId}
                  />
                  {showActions && (
                    <UserActionsMenu
                      workspaceId={workspaceId}
                      userId={user.userId}
                      firstName={user.firstName || ""}
                      lastName={user.lastName || ""}
                      currentRole={user.role}
                    />
                  )}
                </div>

                <div className="space-y-2 border-t pt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Role</span>
                    <RoleBadge role={user.role} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{showActions ? "Joined On" : "Invited On"}</span>
                    <span>{displayDate}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      ) : (
        <div className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}
