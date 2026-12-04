import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RoleBadge } from "@/components/workspace/RoleBadge";
import { UserActionsMenu } from "@/components/workspace/UserActionsMenu";
import { UserIdentityCell } from "@/components/workspace/UserIdentityCell";
import { UsersTableSkeleton } from "@/components/workspace/skeletons/UsersListSkeleton";
import { formatDate } from "@/lib/utils/formatting";
import type { useWorkspaceUsers } from "@/hooks/workspace";

type WorkspaceUserItem = NonNullable<
  ReturnType<typeof useWorkspaceUsers>["data"]
>["users"][number];

export interface UsersTableProps {
  workspaceId: string;
  users: WorkspaceUserItem[];
  status: "accepted" | "pending";
  isPending: boolean;
  emptyMessage: string;
}

export const UsersTable = ({
  workspaceId,
  users,
  status,
  isPending,
  emptyMessage,
}: UsersTableProps) => {
  const showActions = status === "accepted";

  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[45%]">Name</TableHead>
            <TableHead className="w-[20%]">Role</TableHead>
            <TableHead className="w-[25%]">
              {showActions ? "Joined On" : "Invited On"}
            </TableHead>
            {showActions ? <TableHead className="w-[10%]" /> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isPending ? (
            <UsersTableSkeleton showActions={showActions} />
          ) : users.length > 0 ? (
            users.map((user, i) => {
              const displayDate = showActions
                ? formatDate(user.joinedOn)
                : formatDate(user.invitedOn);

              return (
                <TableRow key={`${user.email}-${i}`}>
                  <TableCell>
                    <UserIdentityCell
                      firstName={user.firstName}
                      lastName={user.lastName}
                      email={user.email}
                      avatarId={user.avatarId}
                    />
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={user.role} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {displayDate}
                  </TableCell>
                  {showActions && (
                    <TableCell className="text-right">
                      <UserActionsMenu
                        workspaceId={workspaceId}
                        userId={user.userId}
                        firstName={user.firstName || ""}
                        lastName={user.lastName || ""}
                        currentRole={user.role}
                      />
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                colSpan={showActions ? 4 : 3}
                className="py-10 text-center text-sm text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
